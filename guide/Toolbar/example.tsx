import { DropIcon, PencilSimpleIcon, SunIcon, TrashIcon } from "@phosphor-icons/react";
import { Menu, Toolbar, ToolbarTitle } from "pearl-glass";
import { useState } from "react";

const ROOM_ACTIONS = [
  { label: "Rename", icon: <PencilSimpleIcon /> },
  { label: "Delete", icon: <TrashIcon />, destructive: true },
];

export default function Example() {
  const [has_light, set_light] = useState(true);
  const [has_jets, set_jets] = useState(false);
  const switches = [
    { label: "Light", icon: <SunIcon />, pressed: has_light, onSelect: () => set_light(!has_light) },
    { label: "Jets", icon: <DropIcon />, pressed: has_jets, onSelect: () => set_jets(!has_jets) },
  ];
  return (
    <Toolbar
      items={[
        <ToolbarTitle title="North room" subtitle="Tub 2 of 3" />,
        "spacer",
        switches,
        <Menu aria-label="Room actions" items={ROOM_ACTIONS} />,
      ]}
    />
  );
}
