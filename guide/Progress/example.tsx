import { Field, Glass, Progress } from "pearl-glass";

export default function Example() {
  return (
    <Glass className="pearl_card">
      <Field label="Water" value="96 of 180 l"><Progress value={96} max={180} /></Field>
      <Field label="Clean cycle" note="The time of this task is not known."><Progress /></Field>
    </Glass>
  );
}
