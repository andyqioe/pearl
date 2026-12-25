import { Glass, RadioGroup } from "pearl-glass";

const OILS = [
  { value: "lavender", label: "Lavender" },
  { value: "cedar", label: "Cedar" },
  { value: "none", label: "No oil" },
];

export default function Example() {
  return (
    <Glass className="pearl_card">
      <RadioGroup aria-label="Oil" items={OILS} defaultValue="lavender" />
    </Glass>
  );
}
