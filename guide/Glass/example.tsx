import { Button, Glass } from "pearl-glass";

export default function Example() {
  return (
    <div className="pearl_row">
      <Glass className="pearl_card" style={{ flex: "1 1 280px" }}>
        <h3 className="text_heading">Slow Sunday</h3>
        <p>Warm water, few bubbles and soft light. This scene takes 40 minutes.</p>
        <div className="pearl_row">
          <Button variant="filled">Start</Button>
          <Button>Change</Button>
        </div>
      </Glass>
      <Glass variant="clear" className="pearl_card" style={{ flex: "0 1 200px" }}>
        <span className="text_title">38 °C</span>
        <span className="pearl_name">Water in the tub</span>
      </Glass>
    </div>
  );
}
