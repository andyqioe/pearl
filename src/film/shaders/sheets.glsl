/*
 * The soft part of the film: sheets, folds, clouds and ripples. Colors are linear sRGB.
 * It has no sharp edges, so the engine draws it at a quarter of the film size.
 */
in vec2 v_point;
out vec4 o_color;

uniform sampler2D u_spectrum;
uniform vec3 u_shade;
uniform vec3 u_teal;
uniform vec3 u_mauve;
uniform vec3 u_pearl;
uniform vec3 u_peach;

/* How far a noise position moves from one pixel to the next. */
float measure_step(vec3 point) {
  vec3 change = fwidth(point);
  return max(change.x, max(change.y, change.z));
}

/* Four octaves of noise. An eddy can press them together, and one that is too fine for this image fades. */
float sum_noise(vec3 point, float fineness) {
  float total = 0.0;
  float share = 0.5;
  for (int octave = 0; octave < 4; octave++) {
    float haze = smoothstep(0.30, 0.75, fineness);
    total += share * mix(noise_solid(point), 0.5, haze);
    point = point * 2.03 + 7.1;
    fineness *= 2.03;
    share *= 0.5;
  }
  return total / 0.9375;
}

vec3 pick_sheet(int index, float far) {
  vec3 rose = mix(u_mauve, u_peach, 0.45);
  vec3 near_tones[CREASE_COUNT] = vec3[CREASE_COUNT](rose, u_pearl, u_mauve, u_mauve, u_teal, u_peach, u_mauve);
  vec3 far_tones[CREASE_COUNT] = vec3[CREASE_COUNT](u_mauve, rose, u_mauve, u_teal, u_teal, u_pearl, u_teal);
  return mix(near_tones[index], far_tones[index], far);
}

/* Each sheet of film fills the angle between two creases. */
vec3 paint_sheets(vec2 point, float drift) {
  Crease creases[CREASE_COUNT];
  for (int index = 0; index < CREASE_COUNT; index++) creases[index] = find_crease(index, point);
  vec3 color = vec3(0.0);
  float total = 1e-3;
  for (int index = 0; index < CREASE_COUNT; index++) {
    Crease here = creases[index];
    Crease next = creases[(index + 1) % CREASE_COUNT];
    float edge = 0.010 / max(here.reach, 0.02) + 0.02;
    float share = smoothstep(-edge, edge, here.turn) * smoothstep(-0.30, 0.30, -next.turn);
    color += share * pick_sheet(index, smoothstep(0.05, 0.65, here.reach + drift * 0.6));
    total += share;
  }
  return color / total;
}

/* A noise position that is long in the direction of the flow, so that patches become streaks. */
vec3 stretch_point(vec2 point, float turns, float width) {
  float reach = length(point);
  vec2 ray = point / max(reach, 1e-4);
  return vec3(ray * turns + point * width, reach * 0.9 - u_time * 0.030);
}

/* Silk folds that run along the flow. */
float shade_folds(vec2 point) {
  vec2 ray = point / max(length(point), 1e-4);
  vec3 seed = stretch_point(point, 2.3, 1.4);
  float fineness = measure_step(seed);
  float here = sum_noise(seed, fineness);
  float beside = sum_noise(seed + vec3(vec2(-ray.y, ray.x) * 0.16 + point * 0.02, 0.05), fineness);
  return clamp((here - beside) * 5.0, -1.0, 1.0);
}

/* Long ripples, as on slow water: dark troughs and warm tops. */
vec3 add_ripples(vec3 body, vec2 point) {
  vec2 along = vec2(-0.83, 0.56);
  vec3 seed = vec3(dot(point, along) * 1.9, dot(point, vec2(-along.y, along.x)) * 17.0, u_time * 0.03);
  float fineness = measure_step(seed);
  float mask = smoothstep(-0.02, 0.22, -point.y) * smoothstep(-0.02, 0.30, -point.x);
  if (mask < 0.01) return body;
  float height = sum_noise(seed, fineness);
  float top = smoothstep(0.52, 0.74, height) * smoothstep(0.30, 0.65, noise_solid(vec3(point * 5.0, 2.0)));
  body *= 1.0 + mask * (height - 0.5) * 0.9;
  return mix(body, u_peach, top * mask * 0.50);
}

void main() {
  vec2 point = bend_point((v_point - u_burst) / u_unit);
  float reach = length(point);
  vec3 drift_seed = vec3(point * 1.7, u_time * 0.02 + 4.0);
  float drift = sum_noise(drift_seed, measure_step(drift_seed)) - 0.5;
  vec3 cloud_seed = vec3(point * 2.6 + drift * 1.4, u_time * 0.02 + 14.0);
  float cloud = sum_noise(cloud_seed, measure_step(cloud_seed));
  vec3 veil_seed = stretch_point(point, 1.7, 1.3) + 31.0;
  float veil = sum_noise(veil_seed, measure_step(veil_seed));

  vec3 body = paint_sheets(point, drift);
  body *= 1.0 + 0.40 * shade_folds(point) + 0.55 * drift;
  body = mix(body, mix(u_peach, u_gold * u_shade, 0.35), 0.50 * smoothstep(0.50, 0.78, cloud) * exp(-reach * 1.6));
  vec3 iris = read_pearl(u_spectrum, 1.0 - smoothstep(0.48, 0.64, veil)) * u_shade;
  body = mix(body, iris, 0.36 * smoothstep(0.42, 0.70, veil) * exp(-reach * 1.4));
  o_color = vec4(add_ripples(body, point), 0.0);
}
