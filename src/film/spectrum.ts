/**
 * Interference colors of a thin liquid film in air.
 *
 * Light reflects from the two faces of the film. The path difference between
 * the two reflections sets the color. This module integrates the reflected
 * spectrum with the CIE 1931 observer and returns linear sRGB.
 *
 * Observer fit: Wyman, Sloan and Shirley, "Simple Analytic Approximations to
 * the CIE XYZ Color Matching Functions", JCGT 2013, table 1.
 */

export type Rgb = readonly [red: number, green: number, blue: number];

/** Refractive index of soap water. */
export const FILM_INDEX = 1.33;

/** Longest path difference in the color table. */
export const MAX_PATH_NM = 2000;

/** Number of colors in the table. */
export const SPECTRUM_STEPS = 512;

const _FIRST_WAVE_NM = 380;
const _LAST_WAVE_NM = 780;
const _WAVE_STEP_NM = 5;

type Lobe = readonly [scale: number, peak_nm: number, left: number, right: number];

const _X_LOBES: readonly Lobe[] = [
  [0.362, 442.0, 0.0624, 0.0374],
  [1.056, 599.8, 0.0264, 0.0323],
  [-0.065, 501.1, 0.049, 0.0382],
];
const _Y_LOBES: readonly Lobe[] = [
  [0.821, 568.8, 0.0213, 0.0247],
  [0.286, 530.9, 0.0613, 0.0322],
];
const _Z_LOBES: readonly Lobe[] = [
  [1.217, 437.0, 0.0845, 0.0278],
  [0.681, 459.0, 0.0385, 0.0725],
];

function _sum_lobes(wave_nm: number, lobes: readonly Lobe[]): number {
  return lobes.reduce((sum, [scale, peak_nm, left, right]) => {
    const spread = (wave_nm - peak_nm) * (wave_nm < peak_nm ? left : right);
    return sum + scale * Math.exp(-0.5 * spread * spread);
  }, 0);
}

function _list_waves(): number[] {
  const count = (_LAST_WAVE_NM - _FIRST_WAVE_NM) / _WAVE_STEP_NM + 1;
  return Array.from({ length: count }, (_, index) => _FIRST_WAVE_NM + index * _WAVE_STEP_NM);
}

/** Convert XYZ to linear sRGB (IEC 61966-2-1 primaries). */
function _convert_xyz(x: number, y: number, z: number): Rgb {
  return [
    3.2406 * x - 1.5372 * y - 0.4986 * z,
    -0.9689 * x + 1.8758 * y + 0.0415 * z,
    0.0557 * x - 0.204 * y + 1.057 * z,
  ];
}

function _integrate_waves(reflect: (wave_nm: number) => number): Rgb {
  const total = { x: 0, y: 0, z: 0 };
  for (const wave_nm of _list_waves()) {
    const share = reflect(wave_nm);
    total.x += share * _sum_lobes(wave_nm, _X_LOBES);
    total.y += share * _sum_lobes(wave_nm, _Y_LOBES);
    total.z += share * _sum_lobes(wave_nm, _Z_LOBES);
  }
  return _convert_xyz(total.x, total.y, total.z);
}

/** A mirror that reflects all waves is the white reference. */
const _WHITE = _integrate_waves(() => 1);

/** Color for one path difference. White light gives [1, 1, 1] at full reflection. */
export function read_spectrum(path_nm: number): Rgb {
  const color = _integrate_waves((wave_nm) => Math.sin((Math.PI * path_nm) / wave_nm) ** 2);
  const balance = (channel: 0 | 1 | 2) => Math.max(0, color[channel] / _WHITE[channel]);
  return [balance(0), balance(1), balance(2)];
}

/** Path difference for a film thickness, when you look straight at the film. */
export function measure_path(thickness_nm: number): number {
  return 2 * FILM_INDEX * thickness_nm;
}

/** Color table for the GPU: one RGBA row, linear sRGB. */
export function build_spectrum(): Float32Array {
  const table = new Float32Array(SPECTRUM_STEPS * 4);
  for (let step = 0; step < SPECTRUM_STEPS; step++) {
    const path_nm = (step / (SPECTRUM_STEPS - 1)) * MAX_PATH_NM;
    table.set([...read_spectrum(path_nm), 1], step * 4);
  }
  return table;
}
