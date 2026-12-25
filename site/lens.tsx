/** Sliders for the glass tokens of Glisse. They change three drops that the reader can move over the film. */

import { CopyIcon } from "@phosphor-icons/react";
import { Button, Field, Glass, SegmentedControl, Slider } from "pearl-glass";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { copy_text, use_tools } from "./tools";

enum Dial {
  BEND = "bend",
  SPLIT = "split",
  EDGE = "edge",
  BLUR = "blur",
  VEIL = "veil",
}

enum Lens {
  PEARL = "pearl",
  CLEAR = "clear",
  MILK = "milk",
  PRISM = "prism",
}

interface DialRange {
  readonly label: string;
  readonly token: string;
  readonly unit: string;
  readonly max: number;
  readonly step: number;
}

type DialValues = Readonly<Record<Dial, number>>;

const _DIALS: Readonly<Record<Dial, DialRange>> = {
  [Dial.BEND]: { label: "Bend", token: "--lg-glass-bend", unit: "", max: 4, step: 0.1 },
  [Dial.SPLIT]: { label: "Split of the colors", token: "--lg-glass-dispersion", unit: "", max: 6, step: 0.1 },
  [Dial.EDGE]: { label: "Width of the edge", token: "--lg-glass-depth", unit: "", max: 1, step: 0.02 },
  [Dial.BLUR]: { label: "Blur", token: "--lg-blur", unit: "px", max: 24, step: 0.5 },
  [Dial.VEIL]: { label: "Color in the glass", token: "--veil", unit: "%", max: 100, step: 1 },
};

const _LENSES: Readonly<Record<Lens, DialValues & { readonly label: string }>> = {
  [Lens.PEARL]: { label: "Pearl", bend: 2, split: 2.4, edge: 0.3, blur: 3, veil: 46 },
  [Lens.CLEAR]: { label: "Clear", bend: 2.4, split: 1, edge: 0.6, blur: 0.5, veil: 8 },
  [Lens.MILK]: { label: "Milk", bend: 1, split: 0.6, edge: 0.2, blur: 20, veil: 74 },
  [Lens.PRISM]: { label: "Prism", bend: 3.4, split: 6, edge: 0.8, blur: 0.5, veil: 12 },
};
const _LENS_ITEMS = Object.values(Lens).map((lens) => ({ value: lens, label: _LENSES[lens].label }));

function _write_tokens(values: DialValues): Record<string, string> {
  return Object.fromEntries(Object.values(Dial).map((dial) => [_DIALS[dial].token, `${values[dial]}${_DIALS[dial].unit}`]));
}

const _GLASS_RULE = "--lg-glass: color-mix(in srgb, var(--film_veil) var(--veil), transparent);";

function _write_rule(values: DialValues): string {
  const lines = Object.entries(_write_tokens(values)).map(([token, value]) => `  ${token}: ${value};`);
  return `:root {\n${lines.join("\n")}\n  ${_GLASS_RULE}\n}`;
}

/* ---- drops ---- */

const _KEY_STEP_PX = 12;
const _KEY_MOVES: ReadonlyMap<string, readonly [number, number]> = new Map([
  ["ArrowLeft", [-1, 0]],
  ["ArrowRight", [1, 0]],
  ["ArrowUp", [0, -1]],
  ["ArrowDown", [0, 1]],
]);

interface DropProps {
  readonly className: string;
  readonly label: string;
  readonly children?: ReactNode;
}

function _limit(value: number, least: number, most: number): number {
  return Math.min(Math.max(value, least), most);
}

/** A piece of glass that a pointer or the arrow keys move in its area. */
function _Drop({ className, label, children }: DropProps) {
  const place = useRef({ x: 0, y: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  const move_by = (drop: HTMLElement, step_x: number, step_y: number) => {
    const area = drop.parentElement!;
    const x = _limit(place.current.x + step_x, -drop.offsetLeft, area.clientWidth - drop.offsetLeft - drop.offsetWidth);
    const y = _limit(place.current.y + step_y, -drop.offsetTop, area.clientHeight - drop.offsetTop - drop.offsetHeight);
    place.current = { x, y };
    drop.style.translate = `${x}px ${y}px`;
  };
  const grab = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { x: event.clientX, y: event.clientY };
  };
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    move_by(event.currentTarget, event.clientX - pointer.current.x, event.clientY - pointer.current.y);
    pointer.current = { x: event.clientX, y: event.clientY };
  };
  const nudge = (event: KeyboardEvent<HTMLElement>) => {
    const move = _KEY_MOVES.get(event.key);
    if (!move) return;
    event.preventDefault();
    move_by(event.currentTarget, move[0] * _KEY_STEP_PX, move[1] * _KEY_STEP_PX);
  };
  return (
    <Glass className={`drop ${className}`} role="button" tabIndex={0} aria-label={label} onPointerDown={grab} onPointerMove={drag} onKeyDown={nudge}>
      {children}
    </Glass>
  );
}

export function LensBench() {
  const { notify } = use_tools();
  const [lens, set_lens] = useState<Lens | null>(Lens.CLEAR);
  const [values, set_values] = useState<DialValues>(_LENSES[Lens.CLEAR]);
  const pick_lens = (value: string) => {
    const picked = Object.values(Lens).find((one) => one === value)!;
    set_lens(picked);
    set_values(_LENSES[picked]);
  };
  const turn_dial = (dial: Dial, value: number) => {
    set_lens(null);
    set_values({ ...values, [dial]: value });
  };
  const copy_tokens = () => {
    copy_text(_write_rule(values), "The tokens are on the clipboard.", notify);
  };
  return (
    <section className="band" id="lens" data-calm="0" aria-labelledby="lens_title">
      <div className="band_words pearl_veil">
        <h2 className="text_title" id="lens_title">Change the lens</h2>
        <p>Glisse reads these CSS tokens for each piece of glass. The sliders change the three drops. Move a drop with a finger, a mouse or the arrow keys.</p>
      </div>
      <div className="lens">
        <Glass className="pearl_card">
          <SegmentedControl aria-label="Lens" items={_LENS_ITEMS} value={lens} onValueChange={pick_lens} />
          {Object.values(Dial).map((dial) => {
            const { label, unit, max, step } = _DIALS[dial];
            return (
              <Field key={dial} label={label} value={`${values[dial]} ${unit}`}>
                <Slider min={0} max={max} step={step} value={values[dial]} onValueChange={(value) => turn_dial(dial, value)} />
              </Field>
            );
          })}
          <Button variant="filled" icon={<CopyIcon />} onClick={copy_tokens}>Copy the tokens</Button>
        </Glass>
        <div className="drops" role="group" aria-label="Drops of glass" style={_write_tokens(values) as CSSProperties}>
          <_Drop className="drop_large" label="Large drop">Drag me</_Drop>
          <_Drop className="drop_pill" label="Long drop" />
          <_Drop className="drop_small" label="Small drop" />
        </div>
      </div>
    </section>
  );
}
