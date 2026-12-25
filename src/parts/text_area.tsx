/** A field for more than one line of text. It has the glass of an Input. */

import { Glass } from "glisse";
import { forwardRef, type TextareaHTMLAttributes } from "react";

export interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/** `className` and `style` go to the glass. All other props go to the field on it. */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ onValueChange, className = "", style, ...props }, ref) {
  return (
    <Glass className={`pearl_area ${className}`} style={style}>
      <textarea ref={ref} rows={3} {...props} onChange={(event) => onValueChange?.(event.target.value)} />
    </Glass>
  );
});
