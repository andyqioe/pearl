/** The ground of a page: a film of soap water. The glass bends it. */

import { forwardRef, useEffect, useRef, type HTMLAttributes } from "react";
import { FilmEngine } from "./film/engine";
import type { FilmTune } from "./film/look";

export interface FilmProps extends HTMLAttributes<HTMLDivElement>, Partial<FilmTune> {}

/** Settings that the page did not set keep the value of their token. */
function _drop_empty(change: { [Key in keyof FilmTune]: number | undefined }): Partial<FilmTune> {
  return Object.fromEntries(Object.entries(change).filter(([, value]) => value !== undefined));
}

/** Put the content of the page in it. The warm light goes behind the filled button. */
export const Film = forwardRef<HTMLDivElement, FilmProps>(function Film({ warmth, bubbles, calm, flow, className = "", children, ...props }, ref) {
  const canvas_ref = useRef<HTMLCanvasElement>(null);
  const engine_ref = useRef<FilmEngine | null>(null);
  const change = _drop_empty({ warmth, bubbles, calm, flow });

  useEffect(() => {
    const engine = new FilmEngine(canvas_ref.current!, change);
    engine_ref.current = engine;
    return () => engine.stop();
  }, []);
  useEffect(() => engine_ref.current?.tune(change), [warmth, bubbles, calm, flow]);

  return (
    <div ref={ref} className={`film ${className}`} {...props}>
      <canvas ref={canvas_ref} className="film_canvas" data-glisse-backdrop="" aria-hidden="true" />
      {children}
    </div>
  );
});
