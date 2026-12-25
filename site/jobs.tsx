/** Four things of the source photo, and the rule that each one became. */

import { Button, Checkbox, Field, Glass, Progress, Slider } from "pearl-glass";
import { useState, type CSSProperties } from "react";
import { use_tools, use_tune } from "./tools";

const _ACTIONS = ["Keep", "Share", "Send"];
const _THINGS = ["Towel", "Salt", "Candle", "Music"];

function _FilmJob() {
  const { change_film } = use_tools();
  const calm = Math.round(use_tune().calm * 100);
  return (
    <Glass className="pearl_card">
      <h3 className="text_heading">The film is the ground</h3>
      <p>It lies behind everything. Titles go on the bare film, and long text goes on glass. Make the film calm behind dense work.</p>
      <Field label="Calm" value={`${calm} %`}><Slider value={calm} onValueChange={(share) => change_film({ calm: share / 100 })} /></Field>
    </Glass>
  );
}

function _EdgeJob() {
  const [split, set_split] = useState(2.4);
  const tokens = { "--lg-glass-dispersion": split } as CSSProperties;
  return (
    <Glass className="pearl_card" style={tokens}>
      <h3 className="text_heading">The edge splits the light</h3>
      <p>The photo has a thin rainbow along each fold. The glass makes the same rainbow where its edge bends a line of light. The slider changes the edge of this card.</p>
      <Field label="Split of the colors" value={split}><Slider min={0} max={6} step={0.2} value={split} onValueChange={set_split} /></Field>
    </Glass>
  );
}

function _LightJob() {
  const [primary, set_primary] = useState("Share");
  return (
    <Glass className="pearl_card">
      <h3 className="text_heading">The burst is the one light</h3>
      <p>It sits behind the primary action, and only that action is gold. Pick an action, and the light goes there.</p>
      <div className="pearl_row" role="group" aria-label="Primary action">
        {_ACTIONS.map((action) => (
          <Button key={action} variant={action === primary ? "filled" : "glass"} onClick={() => set_primary(action)}>{action}</Button>
        ))}
      </div>
    </Glass>
  );
}

function _ValueJob() {
  const [packed, set_packed] = useState(["Towel", "Salt"]);
  const toggle = (thing: string) => set_packed(packed.includes(thing) ? packed.filter((one) => one !== thing) : [...packed, thing]);
  return (
    <Glass className="pearl_card">
      <h3 className="text_heading">Teal shows a value</h3>
      <p>The cool water of the photo is the color of all that is on or done: a check, a switch, a slider, a bar.</p>
      <div className="pearl_row" role="group" aria-label="Bath list">
        {_THINGS.map((thing) => (
          <label key={thing} className="check"><Checkbox checked={packed.includes(thing)} onCheckedChange={() => toggle(thing)} />{thing}</label>
        ))}
      </div>
      <Progress aria-label="Bath list" value={packed.length} max={_THINGS.length} />
    </Glass>
  );
}

export function Jobs() {
  return (
    <section className="band" id="photo" data-calm="0.15" aria-labelledby="photo_title">
      <div className="band_words pearl_veil">
        <h2 className="text_title" id="photo_title">Each part of the photo has one job</h2>
        <p>The source is a photo of light on a film of liquid. Four things in it became the four rules of this system.</p>
      </div>
      <div className="jobs">
        <_FilmJob />
        <_LightJob />
        <_EdgeJob />
        <_ValueJob />
      </div>
    </section>
  );
}
