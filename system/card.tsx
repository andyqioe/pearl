/** Shows one example as a card on the design system page. */

import { Film } from "pearl-glass";
import { useEffect, type ComponentType } from "react";
import { createRoot } from "react-dom/client";

type OpenCard = (button: HTMLButtonElement) => void;

const _FIRST_EVENTS = ["pointerdown", "keydown"];

function _point_at(target: Element): void {
  target.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
}

export const press: OpenCard = (button) => button.click();
export const point_at: OpenCard = _point_at;

/** An overlay takes the focus when it opens. Here that would take the focus from the page around the card. */
function _hold_focus(): void {
  const { focus } = HTMLElement.prototype;
  const { showModal } = HTMLDialogElement.prototype;
  HTMLElement.prototype.focus = () => {};
  HTMLDialogElement.prototype.showModal = function show_modal() { this.setAttribute("open", ""); };
  const release = () => {
    HTMLElement.prototype.focus = focus;
    HTMLDialogElement.prototype.showModal = showModal;
  };
  _FIRST_EVENTS.forEach((type) => addEventListener(type, release, { once: true, capture: true }));
}

/** A toast stays while the pointer is on it. */
function _hold_toast(): void {
  const toast = document.querySelector(".pearl_toast");
  if (toast) _point_at(toast);
}

function _use_opening(open: OpenCard | null): void {
  useEffect(() => {
    if (!open) return;
    _hold_focus();
    open(document.querySelector("button")!);
    requestAnimationFrame(_hold_toast);
  }, []);
}

interface CardProps {
  readonly Example: ComponentType;
  readonly open: OpenCard | null;
}

/** The film stands still, because the page shows many cards at the same time. */
function _Card({ Example, open }: CardProps) {
  _use_opening(open);
  return <Film flow={0} className="card"><div className="card_place"><Example /></div></Film>;
}

function _show(content: JSX.Element): void {
  createRoot(document.getElementById("root")!).render(content);
}

export function show_card(Example: ComponentType, open: OpenCard | null = null): void {
  _show(<_Card Example={Example} open={open} />);
}

/** For the example that has its own film. */
export function show_film(Example: ComponentType): void {
  _show(<Example />);
}
