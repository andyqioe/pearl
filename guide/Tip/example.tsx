import { TimerIcon } from "@phosphor-icons/react";
import { Button, Tip } from "pearl-glass";

export default function Example() {
  return (
    <Tip text="24 minutes left">
      <Button icon={<TimerIcon />} aria-label="Timer" />
    </Tip>
  );
}
