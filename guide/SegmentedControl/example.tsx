import { SegmentedControl } from "pearl-glass";

const SCENES = [
  { value: "dusk", label: "Dusk" },
  { value: "deep", label: "Deep" },
  { value: "clear", label: "Clear" },
];

export default function Example() {
  return <SegmentedControl aria-label="Scene" items={SCENES} defaultValue="dusk" />;
}
