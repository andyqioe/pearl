import { PlayIcon, PlusIcon, SunIcon } from "@phosphor-icons/react";
import { Button } from "pearl-glass";

export default function Example() {
  return (
    <div className="pearl_row">
      <Button variant="filled" icon={<PlayIcon />}>Start soak</Button>
      <Button>Change</Button>
      <Button icon={<PlusIcon />}>Add oil</Button>
      <Button icon={<SunIcon />} aria-label="Light" />
      <Button loading>Fill the tub</Button>
      <Button destructive>Empty the tub</Button>
      <Button disabled>Jets</Button>
    </div>
  );
}
