import { Field, Glass, Stepper } from "pearl-glass";
import { useState } from "react";

export default function Example() {
  const [guests, set_guests] = useState(2);
  return (
    <Glass className="pearl_card">
      <Field label="Guests" value={guests} inline>
        <Stepper min={1} max={6} value={guests} onValueChange={set_guests} />
      </Field>
    </Glass>
  );
}
