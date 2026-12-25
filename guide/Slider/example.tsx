import { Field, Glass, Slider } from "pearl-glass";
import { useState } from "react";

export default function Example() {
  const [volume, set_volume] = useState(40);
  const [heat, set_heat] = useState(38);
  return (
    <Glass className="pearl_card">
      <Field label="Music" value={`${volume} %`}>
        <Slider value={volume} onValueChange={set_volume} />
      </Field>
      <Field label="Water heat" value={`${heat} °C`}>
        <Slider min={34} max={42} step={0.5} value={heat} onValueChange={set_heat} />
      </Field>
    </Glass>
  );
}
