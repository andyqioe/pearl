import { Button, Field, Input, Modal, Select, TextArea } from "pearl-glass";
import { useState } from "react";

const TUBS = [
  { value: "north", label: "North room" },
  { value: "garden", label: "Garden" },
];

export default function Example() {
  const [is_open, set_open] = useState(false);
  const close = () => set_open(false);
  return (
    <>
      <Button onClick={() => set_open(true)}>Plan a soak</Button>
      <Modal
        open={is_open}
        onOpenChange={set_open}
        title="Plan a soak"
        footer={<><Button onClick={close}>Cancel</Button><Button variant="filled" onClick={close}>Save</Button></>}
      >
        <div style={{ display: "grid", gap: 16 }}>
          <Field label="Guest"><Input placeholder="Name of the guest" /></Field>
          <Field label="Tub"><Select items={TUBS} /></Field>
          <Field label="Note" note="All guests can read this note."><TextArea /></Field>
        </div>
      </Modal>
    </>
  );
}
