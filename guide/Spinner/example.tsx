import { Chip, Spinner } from "pearl-glass";

export default function Example() {
  return (
    <div className="pearl_row" style={{ gap: 28 }}>
      <Spinner size="sm" aria-label="The heater starts" />
      <Spinner aria-label="The heater starts" />
      <Spinner size="lg" aria-label="The heater starts" />
      <Chip icon={<Spinner size="sm" aria-hidden />}>The heater starts</Chip>
    </div>
  );
}
