import { BathtubIcon, DropIcon, FlowerLotusIcon, TimerIcon } from "@phosphor-icons/react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "pearl-glass";

const PLACES = [
  { value: "tubs", label: "Tubs", icon: <BathtubIcon />, count: 3 },
  { value: "scenes", label: "Scenes", icon: <FlowerLotusIcon />, count: 12 },
  { value: "water", label: "Water", icon: <DropIcon /> },
  { value: "timers", label: "Timers", icon: <TimerIcon /> },
];

export default function Example() {
  return (
    <SidebarProvider breakpoint={0} shortcut={false} style={{ minHeight: 280 }}>
      <Sidebar defaultValue="tubs" aria-label="Bathhouse">
        <SidebarHeader><SidebarTrigger /></SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Bathhouse</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {PLACES.map(({ value, label, icon, count }) => (
                  <SidebarMenuItem key={value}>
                    <SidebarMenuButton value={value}>{icon}<span>{label}</span></SidebarMenuButton>
                    {count && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset />
    </SidebarProvider>
  );
}
