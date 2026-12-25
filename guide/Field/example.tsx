import { Field, Glass, Input, Slider, Switch, TextArea } from "pearl-glass";
import { useState } from "react";

export default function Example() {
  const [heat, set_heat] = useState(38);
  return (
    <Glass className="pearl_card">
      <Field label="Scene name"><Input defaultValue="Slow Sunday" /></Field>
      <Field label="Water heat" value={`${heat} °C`}>
        <Slider min={34} max={42} step={0.5} value={heat} onValueChange={set_heat} />
      </Field>
      <Field label="Jets" inline><Switch defaultChecked /></Field>
      <Field label="Note" note="All guests can read this note.">
        <TextArea placeholder="For example: open the window first" />
      </Field>
    </Glass>
  );
}
