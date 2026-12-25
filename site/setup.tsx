/** How to use the package, in three steps. */

import { CopyIcon } from "@phosphor-icons/react";
import { Button, Glass } from "pearl-glass";
import { Code } from "./code";
import { copy_text, use_tools } from "./tools";

const _STEPS = [
  {
    title: "Add the package",
    code: "npm install github:andyqioe/pearl",
  },
  {
    title: "Put the page on the film",
    code: `import "pearl-glass/pearl.css";
import { Button, Film, Glass } from "pearl-glass";

export function App() {
  return (
    <Film>
      <Glass className="pearl_card">
        <h2 className="text_heading">Evening bath</h2>
        <Button variant="filled">Start soak</Button>
      </Glass>
    </Film>
  );
}`,
  },
  {
    title: "Change the film and the colors",
    code: `<Film warmth={0.8} bubbles={0.3} calm={0.5} flow={0.6}>

:root {
  --gold: #f6cf98;
  --lg-fill: #0d6275;
  --lg-glass-dispersion: 2.4;
}`,
  },
];

export function Setup() {
  const { notify } = use_tools();
  return (
    <section className="band" id="setup" data-calm="0.6" aria-labelledby="setup_title">
      <div className="band_words pearl_veil">
        <h2 className="text_title" id="setup_title">Set it up in three steps</h2>
        <p>The components need React 18 or newer. <a href="https://github.com/andyqioe/pearl">The repository</a> has all tokens and a guide for each component.</p>
      </div>
      <ol className="steps">
        {_STEPS.map(({ title, code }) => (
          <li key={title}>
            <Glass className="pearl_card">
              <div className="split">
                <h3 className="text_heading">{title}</h3>
                <Button icon={<CopyIcon />} aria-label={`Copy the code: ${title}`} onClick={() => copy_text(code, "The code is on the clipboard.", notify)} />
              </div>
              <Code label={`Code: ${title}`} text={code} />
            </Glass>
          </li>
        ))}
      </ol>
    </section>
  );
}
