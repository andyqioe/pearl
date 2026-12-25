import { Button, Dialog } from "pearl-glass";
import { useState } from "react";

export default function Example() {
  const [is_open, set_open] = useState(false);
  const close = () => set_open(false);
  return (
    <>
      <Button onClick={() => set_open(true)}>Stop the soak</Button>
      <Dialog
        open={is_open}
        onOpenChange={set_open}
        title="Stop the soak?"
        description="The tub starts to drain. You cannot fill it again for ten minutes."
        actions={<><Button onClick={close}>Keep soaking</Button><Button variant="filled" onClick={close}>Stop soak</Button></>}
      />
    </>
  );
}
