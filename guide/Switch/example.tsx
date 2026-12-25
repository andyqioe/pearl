import { Field, Glass, Switch } from "pearl-glass";

export default function Example() {
  return (
    <Glass className="pearl_card">
      <Field label="Night light" inline><Switch /></Field>
      <Field label="Warm towels" inline><Switch defaultChecked /></Field>
      <Field label="Steam" note="The steam starts when the tub is full." inline><Switch disabled /></Field>
    </Glass>
  );
}
