import { Film, Glass } from "pearl-glass";

export default function Example() {
  return (
    <Film warmth={0.7} bubbles={0.8}>
      <Glass className="pearl_card" style={{ width: "min(280px, 80%)", margin: "40px auto" }}>
        <h3 className="text_heading">Evening bath</h3>
        <p>The film moves behind this card. The glass bends the light at its edge.</p>
      </Glass>
    </Film>
  );
}
