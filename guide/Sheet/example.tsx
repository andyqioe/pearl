import { Button, Field, SegmentedControl, Sheet, Slider } from "pearl-glass";
import { useState } from "react";

const SCENES = [
  { value: "dusk", label: "Dusk" },
  { value: "deep", label: "Deep" },
  { value: "clear", label: "Clear" },
];

export default function Example() {
  const [is_open, set_open] = useState(false);
  const [heat, set_heat] = useState(38);
  return (
    <>
      <Button onClick={() => set_open(true)}>Change the scene</Button>
      <Sheet open={is_open} onOpenChange={set_open} title="Scene" closeButton>
        <div style={{ display: "grid", gap: 20 }}>
          <Field label="Mood"><SegmentedControl items={SCENES} defaultValue="dusk" /></Field>
          <Field label="Water heat" value={`${heat} °C`}>
            <Slider min={34} max={42} step={0.5} value={heat} onValueChange={set_heat} />
          </Field>
        </div>
      </Sheet>
    </>
  );
}
