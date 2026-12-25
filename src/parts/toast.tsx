/** A short message at the bottom of the window. It closes itself. */

import { Glass } from "glisse";
import { forwardRef, useEffect, useState, type HTMLAttributes, type ReactNode } from "react";
import type { Tone } from "./tone";

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon?: ReactNode;
  /** The color of the icon. The words must give the same message, because some people do not see the color. */
  tone?: Tone;
  /** A button at the end, such as "Undo". */
  action?: ReactNode;
  /** Time on the screen. The toast stays longer while the pointer or the focus is on it. */
  seconds?: number;
  /** The time starts again when plain words change. */
  children?: ReactNode;
}

/** The empty region stays on the page, because a screen reader reads only what comes into a region that is there. */
export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast({ open, onOpenChange, icon, tone, action, seconds = 5, className = "", children, ...props }, ref) {
  const [is_shown, set_shown] = useState(open);
  const [is_pointed, set_pointed] = useState(false);
  const [is_focused, set_focused] = useState(false);
  const is_timed = open && !is_pointed && !is_focused;
  /** Elements are new at each render, so they do not start the time again. */
  const words = typeof children === "string" ? children : null;
  if (open && !is_shown) set_shown(true);

  useEffect(() => {
    if (!is_timed) return;
    const timer = setTimeout(() => onOpenChange(false), seconds * 1000);
    return () => clearTimeout(timer);
  }, [is_timed, seconds, words]);

  /** The browser does not always tell that a removed toast has lost the pointer or the focus. */
  const remove = () => {
    if (open) return;
    set_shown(false);
    set_pointed(false);
    set_focused(false);
  };
  return (
    <div
      className="pearl_toast_place"
      role="status"
      onPointerEnter={() => set_pointed(true)}
      onPointerLeave={() => set_pointed(false)}
      onFocus={() => set_focused(true)}
      onBlur={() => set_focused(false)}
    >
      {is_shown && (
        <Glass ref={ref} className={`pearl_toast ${className}`} data-tone={tone} data-leaving={open ? undefined : ""} onAnimationEnd={remove} {...props}>
          {icon}
          <span className="pearl_words">{children}</span>
          {action}
        </Glass>
      )}
    </div>
  );
});
