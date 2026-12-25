import { Combobox } from "pearl-glass";

const OILS = [
  { value: "cedar", label: "Cedar" },
  { value: "eucalyptus", label: "Eucalyptus" },
  { value: "lavender", label: "Lavender" },
  { value: "orange", label: "Orange" },
  { value: "rosemary", label: "Rosemary" },
];

export default function Example() {
  return <Combobox aria-label="Oil" placeholder="Find an oil" items={OILS} empty="There is no oil with this name." />;
}
