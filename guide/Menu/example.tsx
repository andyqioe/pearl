import { CopyIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import { Menu, type MenuEntry } from "pearl-glass";

const ACTIONS: MenuEntry[] = [
  { label: "Rename", icon: <PencilSimpleIcon /> },
  { label: "Duplicate", icon: <CopyIcon /> },
  "separator",
  { label: "Delete", icon: <TrashIcon />, destructive: true },
];

export default function Example() {
  return <Menu aria-label="Scene actions" items={ACTIONS} align="start" />;
}
