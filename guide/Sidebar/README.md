A column that lists the places of an app. A button shows and hides it.

- Build it from its parts: `SidebarProvider`, `Sidebar`, `SidebarContent`, `SidebarGroup`, `SidebarMenu`, `SidebarMenuItem` and `SidebarMenuButton`. Put the page in `SidebarInset`.
- Give each `SidebarMenuButton` a `value`, and give the `Sidebar` the `value` of the open place.
- `collapsible="icon"` keeps a column of icons. Then give each button a `tooltip`.
- In a window that is narrower than `breakpoint`, the sidebar lies over the page.
- For a link, use `render={<a href="…" />}` on the button.
