import { BathtubIcon, DropIcon, FlowerLotusIcon, UserIcon } from "@phosphor-icons/react";
import { TabBar } from "pearl-glass";

const PLACES = [
  { value: "tubs", label: "Tubs", icon: <BathtubIcon /> },
  { value: "scenes", label: "Scenes", icon: <FlowerLotusIcon /> },
  { value: "water", label: "Water", icon: <DropIcon /> },
  { value: "you", label: "You", icon: <UserIcon /> },
];

export default function Example() {
  return <TabBar aria-label="Places" items={PLACES} defaultValue="tubs" />;
}
