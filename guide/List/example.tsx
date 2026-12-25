import { BathtubIcon, FlowerLotusIcon, WindIcon } from "@phosphor-icons/react";
import { Button, List } from "pearl-glass";

const SCENES = [
  { label: "Slow Sunday", note: "38 °C, 40 minutes", icon: <BathtubIcon />, trailing: <Button aria-label="Play Slow Sunday">Play</Button> },
  { label: "Lotus", note: "36 °C, 25 minutes", icon: <FlowerLotusIcon />, trailing: <Button aria-label="Play Lotus">Play</Button> },
  { label: "Cold start", note: "18 °C, 3 minutes", icon: <WindIcon />, trailing: <Button aria-label="Play Cold start">Play</Button> },
];

export default function Example() {
  return <List aria-label="Scenes" items={SCENES} />;
}
