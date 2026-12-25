/** A short status: an icon and one or two words. */

import { Glass } from "glisse";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import type { Tone } from "./tone";

export interface ChipProps extends HTMLAttributes<HTMLDivElement> {
  icon?: ReactNode;
  /** The color of the icon. The words must give the same message, because some people do not see the color. */
  tone?: Tone;
}

export const Chip = forwardRef<HTMLDivElement, ChipProps>(function Chip({ icon, tone, className = "", children, ...props }, ref) {
  return (
    <Glass ref={ref} className={`pearl_chip ${className}`} data-tone={tone} {...props}>
      {icon}
      <span>{children}</span>
    </Glass>
  );
});
