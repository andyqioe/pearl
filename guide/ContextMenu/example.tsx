import { CopyIcon, PlayIcon, TrashIcon } from "@phosphor-icons/react";
import { ContextMenu, Glass, type MenuEntry } from "pearl-glass";

const ACTIONS: MenuEntry[] = [
  { label: "Play", icon: <PlayIcon /> },
  { label: "Duplicate", icon: <CopyIcon /> },
  "separator",
  { label: "Delete", icon: <TrashIcon />, destructive: true },
];

export default function Example() {
  return (
    <ContextMenu aria-label="Scene actions" items={ACTIONS}>
      <Glass className="pearl_card">
        <span className="pearl_name">Slow Sunday</span>
        <span className="pearl_note">Click with the right button, or hold a finger here.</span>
      </Glass>
    </ContextMenu>
  );
}
