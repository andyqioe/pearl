/** The first screen: the title and a sample bath whose controls change the film of the page. */

import { ArrowCounterClockwiseIcon, CheckCircleIcon, InfoIcon, PauseIcon, PlayIcon, TimerIcon } from "@phosphor-icons/react";
import { Button, Chip, Field, Glass, Progress, SegmentedControl, Slider, Switch, type Tone } from "pearl-glass";
import { useEffect, useState, type ReactNode } from "react";
import { use_tools } from "./tools";

enum Scene {
  DUSK = "dusk",
  DEEP = "deep",
  CLEAR = "clear",
}

enum Phase {
  EMPTY,
  FILLING,
  FULL,
}

interface PhaseLook {
  readonly label: string;
  readonly tone: Tone;
  readonly icon: ReactNode;
  readonly action: string;
  readonly action_icon: ReactNode;
  /** Where the button leads. */
  readonly next: Phase;
}

const _SCENES: Readonly<Record<Scene, { readonly label: string; readonly heat: number; readonly foam: number; readonly calm: number }>> = {
  [Scene.DUSK]: { label: "Dusk", heat: 38, foam: 55, calm: 0 },
  [Scene.DEEP]: { label: "Deep", heat: 35.5, foam: 20, calm: 0.35 },
  [Scene.CLEAR]: { label: "Clear", heat: 36.5, foam: 5, calm: 0.75 },
};
const _SCENE_ITEMS = Object.values(Scene).map((scene) => ({ value: scene, label: _SCENES[scene].label }));

const _PHASES: Readonly<Record<Phase, PhaseLook>> = {
  [Phase.EMPTY]: { label: "Empty", tone: "info", icon: <InfoIcon />, action: "Start soak", action_icon: <PlayIcon />, next: Phase.FILLING },
  [Phase.FILLING]: { label: "Filling", tone: "warning", icon: <TimerIcon />, action: "Stop the water", action_icon: <PauseIcon />, next: Phase.EMPTY },
  [Phase.FULL]: { label: "Full", tone: "success", icon: <CheckCircleIcon />, action: "Drain the tub", action_icon: <ArrowCounterClockwiseIcon />, next: Phase.EMPTY },
};

const _TUB_LITERS = 180;
const _FILL_STEP_LITERS = 3;
const _FILL_STEP_MS = 120;
const _LEAST_HEAT = 34;
const _MOST_HEAT = 42;
const _QUIET_FLOW = 0.35;

function _find_warmth(heat: number): number {
  return 0.15 + 0.75 * ((heat - _LEAST_HEAT) / (_MOST_HEAT - _LEAST_HEAT));
}

/** The water of the tub, and the button that starts and stops it. */
function _use_tap() {
  const [phase, set_phase] = useState(Phase.EMPTY);
  const [liters, set_liters] = useState(0);
  useEffect(() => {
    if (phase !== Phase.FILLING) return;
    const timer = setInterval(() => set_liters((now) => Math.min(_TUB_LITERS, now + _FILL_STEP_LITERS)), _FILL_STEP_MS);
    return () => clearInterval(timer);
  }, [phase]);
  useEffect(() => {
    if (liters === _TUB_LITERS) set_phase(Phase.FULL);
  }, [liters]);
  const turn = () => {
    set_phase(_PHASES[phase].next);
    set_liters(0);
  };
  return { phase, liters, turn };
}

function _BathCard() {
  const { change_film, notify } = use_tools();
  const [scene, set_scene] = useState(Scene.DUSK);
  const [heat, set_heat] = useState(_SCENES[Scene.DUSK].heat);
  const [foam, set_foam] = useState(_SCENES[Scene.DUSK].foam);
  const [has_jets, set_jets] = useState(true);
  const { phase, liters, turn } = _use_tap();
  const look = _PHASES[phase];

  useEffect(() => change_film({ warmth: _find_warmth(heat), bubbles: foam / 100 }), [heat, foam]);
  useEffect(() => change_film({ flow: has_jets ? 1 : _QUIET_FLOW }), [has_jets]);
  useEffect(() => {
    if (phase === Phase.FULL) notify(`The tub is full. The water has ${heat} °C.`, "success");
  }, [phase]);

  const pick_scene = (value: string) => {
    const picked = Object.values(Scene).find((one) => one === value)!;
    set_scene(picked);
    set_heat(_SCENES[picked].heat);
    set_foam(_SCENES[picked].foam);
    change_film({ calm: _SCENES[picked].calm });
  };
  return (
    <Glass className="pearl_card" role="group" aria-labelledby="bath_title">
      <div className="split">
        <h2 className="text_heading" id="bath_title">Evening bath</h2>
        <Chip icon={look.icon} tone={look.tone} role="status">{look.label}</Chip>
      </div>
      <SegmentedControl aria-label="Scene" items={_SCENE_ITEMS} value={scene} onValueChange={pick_scene} />
      <Field label="Water heat" value={`${heat} °C`}>
        <Slider min={_LEAST_HEAT} max={_MOST_HEAT} step={0.5} value={heat} onValueChange={set_heat} />
      </Field>
      <Field label="Bubbles" value={`${foam} %`}>
        <Slider value={foam} onValueChange={set_foam} />
      </Field>
      <Field label="Jets" inline><Switch checked={has_jets} onCheckedChange={set_jets} /></Field>
      <Field label="Water" value={`${liters} of ${_TUB_LITERS} l`}><Progress value={liters} max={_TUB_LITERS} /></Field>
      <Button variant="filled" icon={look.action_icon} onClick={turn}>{look.action}</Button>
    </Glass>
  );
}

function _go_to(section: string): void {
  location.hash = section;
}

export function Hero() {
  return (
    <section className="band hero" data-calm="0">
      <div className="hero_words">
        <h1 className="text_display">Pearl</h1>
        <p className="lead pearl_veil">A design system of liquid glass. Its components come from Glisse. They stand on a thin film of soap water that swirls, and they bend its light.</p>
        <div className="pearl_row">
          <Button onClick={() => _go_to("components")}>See the components</Button>
          <Button onClick={() => _go_to("setup")}>Set it up</Button>
        </div>
        <p className="text_note pearl_veil">The bath screen is a sample. Its controls change the film behind this page.</p>
      </div>
      <_BathCard />
    </section>
  );
}
