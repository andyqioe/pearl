import { Checkbox, Glass } from "pearl-glass";
import { useState } from "react";

const THINGS = ["Towel", "Salt", "Candle"];

export default function Example() {
  const [packed, set_packed] = useState(["Towel"]);
  const toggle = (thing: string) => set_packed(packed.includes(thing) ? packed.filter((one) => one !== thing) : [...packed, thing]);
  const is_full = packed.length === THINGS.length;
  const is_partial = packed.length > 0 && !is_full;
  return (
    <Glass className="pearl_card">
      <label className="pearl_row">
        <Checkbox checked={is_full} indeterminate={is_partial} onCheckedChange={() => set_packed(is_full ? [] : THINGS)} />
        Bath list
      </label>
      {THINGS.map((thing) => (
        <label key={thing} className="pearl_row">
          <Checkbox checked={packed.includes(thing)} onCheckedChange={() => toggle(thing)} />
          {thing}
        </label>
      ))}
    </Glass>
  );
}
