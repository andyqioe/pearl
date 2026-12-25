import { UserIcon } from "@phosphor-icons/react";
import { Input } from "pearl-glass";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Input aria-label="Guest" placeholder="Name of the guest" icon={<UserIcon />} />
      <Input aria-label="Scene name" defaultValue="Slow Sunday" clearable />
      <Input aria-label="Heat" defaultValue="38" trailing="°C" inputMode="decimal" />
    </div>
  );
}
