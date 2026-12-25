/** The name, the value and the note of one control. */

import { cloneElement, forwardRef, useId, type HTMLAttributes, type ReactElement, type ReactNode } from "react";

export interface FieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The name of the control. A click on it goes to the control. */
  label: ReactNode;
  /** The value of the control in words, such as "38 °C". */
  value?: ReactNode;
  /** Help for the control. */
  note?: ReactNode;
  /** Puts the control on the line of its name, as for a switch. */
  inline?: boolean;
  /** One control. It gets its name and its note from the field. */
  children: ReactElement;
}

export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field({ label, value, note, inline = false, className = "", children, ...props }, ref) {
  const id = useId();
  const name_id = `${id}name`;
  const note_id = `${id}note`;
  const links = { id, "aria-labelledby": name_id, "aria-describedby": note ? note_id : undefined };
  return (
    <div ref={ref} className={`pearl_field ${className}`} data-inline={inline || undefined} {...props}>
      <label className="pearl_name" id={name_id} htmlFor={id}>{label}</label>
      {value && <output className="pearl_value" htmlFor={id}>{value}</output>}
      {cloneElement(children, links)}
      {note && <p className="pearl_note" id={note_id}>{note}</p>}
    </div>
  );
});
