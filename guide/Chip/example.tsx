import { CheckCircleIcon, InfoIcon, TimerIcon, WarningIcon, XCircleIcon } from "@phosphor-icons/react";
import { Chip } from "pearl-glass";

export default function Example() {
  return (
    <div className="pearl_row">
      <Chip icon={<InfoIcon />} tone="info">Three guests</Chip>
      <Chip icon={<CheckCircleIcon />} tone="success">Water is clean</Chip>
      <Chip icon={<WarningIcon />} tone="warning">Low water</Chip>
      <Chip icon={<XCircleIcon />} tone="danger">Heater fault</Chip>
      <Chip icon={<TimerIcon />}>24 min</Chip>
    </div>
  );
}
