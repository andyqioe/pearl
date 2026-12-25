import { Glass, ScrollArea, Toolbar, ToolbarTitle } from "pearl-glass";

const STEPS = [
  "Open the window for five minutes.",
  "Fill the tub with water of 38 °C.",
  "Add two spoons of salt.",
  "Put a dry towel near the tub.",
  "Set the light to dusk.",
  "Soak for 20 minutes.",
  "Drink a glass of water.",
  "Rest for ten minutes.",
];

export default function Example() {
  return (
    <Glass style={{ position: "relative", height: 260, borderRadius: 28 }}>
      <Toolbar items={[<ToolbarTitle title="Slow Sunday" />]} style={{ position: "absolute", zIndex: 1, top: 16, left: 20 }} />
      <ScrollArea bar={56} style={{ height: "100%" }} tabIndex={0} aria-label="Steps of Slow Sunday">
        <ol style={{ display: "grid", gap: 14, margin: 0, padding: "0 24px 24px 44px" }}>
          {STEPS.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </ScrollArea>
    </Glass>
  );
}
