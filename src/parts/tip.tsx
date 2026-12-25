/** The name of a control in words, beside the control. */

import { Glass } from "glisse";
import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactElement, type ReactNode } from "react";

export interface TipProps {
  text: ReactNode;
  /** One control, such as a button with only an icon. */
  children: ReactElement;
}

/** The names that the browser gives in its events. */
enum PointerKind {
  MOUSE = "mouse",
}

enum Key {
  ESCAPE = "Escape",
}

/** React warns about a layout effect on a server. */
const _use_layout = typeof document === "undefined" ? useEffect : useLayoutEffect;
/** Smallest space between a tip and the edge of the window. */
const _EDGE_PX = 8;

/** A tip is above the middle of its control. Near an edge of the window it moves to the side, or below the control. */
function _place_tip(tip: HTMLElement): void {
  const host = tip.parentElement!.getBoundingClientRect();
  const middle = host.left + host.width / 2;
  const past_left = _EDGE_PX - (middle - tip.offsetWidth / 2);
  const past_right = middle + tip.offsetWidth / 2 + _EDGE_PX - document.documentElement.clientWidth;
  tip.style.setProperty("--shift", `${Math.max(past_left, 0) - Math.max(past_right, 0)}px`);
  tip.toggleAttribute("data-below", host.top < tip.offsetHeight + 2 * _EDGE_PX);
}

export function Tip({ text, children }: TipProps) {
  const tip_ref = useRef<HTMLDivElement>(null);
  const tip_id = useId();
  const [is_open, set_open] = useState(false);
  _use_layout(() => {
    if (is_open) _place_tip(tip_ref.current!);
  }, [is_open]);

  const close = () => set_open(false);
  const show_hover = (event: PointerEvent) => set_open(event.pointerType === PointerKind.MOUSE);
  const show_focus = (event: FocusEvent) => set_open(event.target.matches(":focus-visible"));
  const close_escape = (event: KeyboardEvent) => event.key === Key.ESCAPE && close();
  return (
    <span className="pearl_tip_host" onPointerEnter={show_hover} onPointerLeave={close} onFocus={show_focus} onBlur={close} onKeyDown={close_escape}>
      {cloneElement(children, { "aria-describedby": tip_id })}
      <Glass ref={tip_ref} className="pearl_tip" role="tooltip" id={tip_id} hidden={!is_open}>{text}</Glass>
    </span>
  );
}
