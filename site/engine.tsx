/** How a frame is made, the numbers of this page, and what happens when conditions change. */

import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { Button, Glass } from "pearl-glass";
import { useEffect, useState } from "react";
import { use_tools } from "./tools";

const _STEPS = [
  { name: "sheets", title: "Sheets", note: "Pearl draws the soft folds at a quarter of the size. Eddies turn them all the time.", alt: "Soft folds of teal and peach that curl" },
  { name: "film", title: "Film", note: "It adds the rainbows, the lines of light, the bubbles and the burst.", alt: "The folds with a bright burst, rainbows and bubbles" },
  { name: "glass", title: "Glass", note: "Glisse draws each piece of glass from the film. It bends, blurs and lights it.", alt: "A card and a clear drop of glass that bend the film" },
];

const _CONDITIONS = [
  { when: "No WebGL2", then: "The film is a still picture in CSS. The glass blurs it, and all components work." },
  { when: "Slow GPU", then: "The film lowers its resolution and its frame rate." },
  { when: "Film out of view", then: "The film stops and gives its GPU context back." },
  { when: "Reduced motion", then: "The film is still, and the components move less." },
  { when: "Less transparency", then: "Glisse makes the glass solid." },
  { when: "More contrast", then: "The glass becomes solid with a line around it. The film holds a contrast of 10 to 1." },
  { when: "Forced colors", then: "The film goes away. The system colors the components." },
];

interface PageNumbers {
  readonly glass_count: number;
  readonly drawn_count: number;
  readonly film_size: string;
  readonly frame_ms: number;
}

const _NUMBERS_MS = 500;
const _EMPTY_NUMBERS: PageNumbers = { glass_count: 0, drawn_count: 0, film_size: "0 × 0", frame_ms: 0 };

function _read_numbers(frame_ms: number): PageNumbers {
  const film = document.querySelector<HTMLCanvasElement>(".film_canvas")!;
  return {
    glass_count: document.querySelectorAll(".lg-glass").length,
    drawn_count: document.querySelectorAll('[data-drawn="whole"]').length,
    film_size: `${film.width} × ${film.height}`,
    frame_ms,
  };
}

/** Count the frames of the browser, and read the page two times in a second. */
function _use_numbers(): PageNumbers {
  const [numbers, set_numbers] = useState(_EMPTY_NUMBERS);
  useEffect(() => {
    let frames = 0;
    let frame_id = 0;
    const count_frame = () => {
      frames += 1;
      frame_id = requestAnimationFrame(count_frame);
    };
    const timer = setInterval(() => {
      set_numbers(_read_numbers(_NUMBERS_MS / Math.max(frames, 1)));
      frames = 0;
    }, _NUMBERS_MS);
    count_frame();
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(frame_id);
    };
  }, []);
  return numbers;
}

function _Numbers() {
  const { glass_count, drawn_count, film_size, frame_ms } = _use_numbers();
  return (
    <dl className="numbers">
      <div><dt>Pieces of glass</dt><dd>{glass_count}</dd></div>
      <div><dt>Drawn by the GPU</dt><dd>{drawn_count}</dd></div>
      <div><dt>Film canvas</dt><dd>{film_size}</dd></div>
      <div><dt>Time between frames</dt><dd>{frame_ms.toFixed(1)} ms</dd></div>
    </dl>
  );
}

function _StopButton() {
  const { stop_film } = use_tools();
  const [is_stopped, set_stopped] = useState(false);
  const toggle = () => {
    stop_film(!is_stopped);
    set_stopped(!is_stopped);
  };
  return <Button variant="filled" icon={is_stopped ? <PlayIcon /> : <PauseIcon />} onClick={toggle}>{is_stopped ? "Start the film" : "Stop the film"}</Button>;
}

export function EngineNotes() {
  return (
    <section className="band" id="engine" data-calm="0.6" aria-labelledby="engine_title">
      <div className="band_words pearl_veil">
        <h2 className="text_title" id="engine_title">Two engines draw each frame</h2>
        <p>Pearl draws the film in one canvas. Then Glisse draws each piece of glass from that canvas. The text, the focus and the forms stay HTML.</p>
      </div>
      <div className="engine">
        <Glass className="pearl_card engine_steps">
          <ol>
            {_STEPS.map(({ name, title, note, alt }) => (
              <li key={name}>
                <img className="by_day" src={`pass/day_${name}.jpg`} alt={alt} width="480" height="360" />
                <img className="by_night" src={`pass/night_${name}.jpg`} alt={`${alt}, at night`} width="480" height="360" />
                <b>{title}</b>
                <span>{note}</span>
              </li>
            ))}
          </ol>
          <p className="text_note">The pictures come from the engines themselves.</p>
        </Glass>
        <Glass className="pearl_card" role="group" aria-labelledby="numbers_title">
          <h3 className="text_heading" id="numbers_title">This page now</h3>
          <_Numbers />
          <_StopButton />
        </Glass>
        <Glass className="pearl_card" role="group" aria-labelledby="conditions_title">
          <h3 className="text_heading" id="conditions_title">When conditions change</h3>
          <dl className="conditions">
            {_CONDITIONS.map(({ when, then }) => <div key={when}><dt>{when}</dt><dd>{then}</dd></div>)}
          </dl>
        </Glass>
      </div>
    </section>
  );
}
