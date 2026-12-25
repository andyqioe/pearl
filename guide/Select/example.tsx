import { Select } from "pearl-glass";

const TUBS = [
  { value: "north", label: "North room" },
  { value: "garden", label: "Garden" },
  { value: "roof", label: "Roof" },
];

export default function Example() {
  return <Select aria-label="Tub" items={TUBS} defaultValue="garden" />;
}
