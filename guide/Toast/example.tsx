import { CheckCircleIcon } from "@phosphor-icons/react";
import { Button, Toast } from "pearl-glass";
import { useState } from "react";

export default function Example() {
  const [is_open, set_open] = useState(false);
  const undo = <Button size="md" onClick={() => set_open(false)}>Undo</Button>;
  return (
    <>
      <Button onClick={() => set_open(true)}>Save the scene</Button>
      <Toast open={is_open} onOpenChange={set_open} tone="success" icon={<CheckCircleIcon />} action={undo}>
        Slow Sunday is saved.
      </Toast>
    </>
  );
}
