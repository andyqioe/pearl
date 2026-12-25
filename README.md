# Pearl

Pearl is a design system for React. Its surfaces look like liquid glass on a film of soap water.
The GPU draws the film, the film swirls all the time, and the glass bends its light.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/wide_night.jpg">
  <img src="docs/wide_day.jpg" alt="The first screen of the showcase: the title Pearl and a glass card with bath controls, on a film of teal and peach liquid with a rainbow and a burst of warm light">
</picture>

The components come from [Glisse](https://glisse.kelvinzhang.ca/) (version 1.0.2). Pearl adds the film, the colors, the type and 6 parts.
There is also a version in SwiftUI and Metal: [pearl-swiftui](https://github.com/andyqioe/pearl-swiftui).

## Demo

The film while it moves. Eddies leave the light and curl the folds and the rainbows:

<img src="docs/film.webp" alt="The film moves behind the first screen of the showcase" width="100%">

On a phone, by day and by night:

<p>
  <img src="docs/phone_day.jpg" alt="The bath screen on a phone by day" width="49%">
  <img src="docs/phone_night.jpg" alt="The bath screen on a phone by night" width="49%">
</p>

The components:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/parts_night.jpg">
  <img src="docs/parts_day.jpg" alt="Cards, lists, buttons, menus and fields of glass">
</picture>

To open the showcase on your computer, you need Node 22.18 or later:

```sh
git clone https://github.com/andyqioe/pearl.git
cd pearl
npm install
```

Then open `dist/site/index.html` in a browser. A server is not necessary.

## Use it in a project

```sh
npm install github:andyqioe/pearl
```

```tsx
import "pearl-glass/pearl.css";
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
}
```

Put all content of the page in one `Film`. The warm light goes behind the filled button.
The theme follows the system. To set it yourself, put `data-theme="light"` or `data-theme="dark"` on `<html>`.

These props change the film. Each value is 0 to 1:

| Prop | What it changes |
| --- | --- |
| `flow` | The speed of the swirls. 0 stops the film. |
| `calm` | 0 shows the full film. Use 0.7 or more behind dense work. |
| `warmth` | The size and the strength of the light. |
| `bubbles` | The quantity of gold bubbles. |

For a page without a build step, load `dist/pearl.css`, then React 18 and ReactDOM 18 (UMD), then `dist/pearl.js`. The script makes `window.Pearl`.

## Components

| Group | From Glisse | Made by Pearl |
| --- | --- | --- |
| Surfaces | Glass, ScrollArea | Film, List |
| Actions | Button, Menu, ContextMenu | |
| Input | Input, SearchField, Select, Combobox, Checkbox, RadioGroup, Switch, Slider, Stepper, SegmentedControl | Field, TextArea |
| Navigation | Toolbar, Sidebar, TabBar | |
| Status | Progress, Spinner | Chip, Toast, Tip |
| Overlays | Dialog, Modal, Sheet | |

[`guide/`](guide) has an example and the rules of each component. [`system/README.md`](system/README.md) has the rules for color, type, glass and words.

Take all components from `pearl-glass`. The package has Glisse inside, because the build changes one line of its code (see "How a frame is drawn"). An import from `glisse` gives a second copy, without this change.

## How a frame is drawn

1. `engine.ts` finds the place of the light: the filled button nearest to the middle of the window. An open dialog comes first.
2. `crease.glsl` bends the film. Six eddies leave the light one after the other. Each one turns the film around its middle, grows, and goes out of the picture.
3. `sheets.glsl` draws the soft folds at a quarter of the size.
4. `film.glsl` adds the rainbows, the lines of light, the bubbles and the burst. The result is one canvas behind the page.
5. Glisse finds this canvas (`data-glisse-backdrop`) and draws each piece of glass in the window from it with WebGL2. It bends, blurs and colors the film.

Glisse cannot know if a canvas changed. So it draws all glass again in each frame, also when the picture is still.
The film marks its canvas after each picture, and `scripts/bundle.ts` changes the line of Glisse that asks for a new picture. With this change the glass rests until the film has a new picture, and a still film needs no GPU work.

The film paints 30 times each second at most.
The rainbow colors are calculated. `spectrum.ts` adds the interference of light in a thin film over the visible spectrum.

## When conditions change

| Condition | Result |
| --- | --- |
| No WebGL2, or a shader error | The film is a still picture in CSS. The glass blurs it, and all components work. |
| Slow GPU | The film lowers its resolution and its frame rate, in two steps. |
| Film out of view | The film stops and gives its GPU context back. |
| Reduced motion | The film is still, and the components move less. |
| Less transparency | Glisse makes the glass solid. |
| More contrast | The glass becomes solid with a line around it. The film holds a contrast of 10 to 1. |
| Forced colors | The film goes away. The system colors the components. |

## Work on it

| Command | What it does |
| --- | --- |
| `npm run build` | Builds all of `dist/`. |
| `npm run check` | Checks the types. |
| `npm test` | Builds, then runs all tests in Chrome. |
| `npm test parts` | Builds, then runs only `tests/parts.test.ts`. |
| `npm run shots` | Builds, then takes the pictures of this page. It needs `ffmpeg`. |

The tests use the Chrome of your computer. To use a different browser, set its path in the variable `CHROMIUM`.

| Path | Content |
| --- | --- |
| `tokens.json` | All values: colors, type, space, glass and film. |
| `css/` | The film, the look of the Glisse components, and the parts of Pearl. |
| `src/film/` | The engine of the film. `src/film/shaders/` has the GPU code. |
| `src/parts/` | The parts that Glisse does not have. |
| `guide/` | One example and one README for each component. |
| `site/` | The showcase page. |
| `system/` | The brand book, and the cards that the tests open. |
| `scripts/` | The build. |
| `tests/` | The tests. |
| `docs/` | The pictures of this page. |

Names are in `snake_case`, also in TypeScript. Only the names that React and Glisse need are different, such as `className` and `onValueChange`.

The tests check these things:

- The film: the swirls, the place of the light, the contrast of its pixels, a lost GPU context, no WebGL2, and thirty films on one page.
- The glass: it rests while the film is still, and by night the ink has a contrast of 4.5 to 1 on each glass color.
- Each component by day and by night, with its overlay open: all text has a contrast of 4.5 to 1 on the drawn pixels.
- The showcase: the contrast of all text, with and without WebGL2, the names of all controls, and the width of a phone.

## Limits

- The glass bends the film. It does not bend the text or the pictures of the page. This is how Glisse draws over a canvas.
- Glass on glass is a flat, faint layer. This is a rule of Glisse.
- Glisse writes its styles when its script starts. A page that a server renders shows without them for that time.
- The version of Glisse is fixed (1.0.2), because the rules in `css/pearl.css` use its class names.
- The tests ran in Chromium with a software renderer, so the speed on a real GPU is not known. Safari, Firefox and a real iPhone are not tested.

## Licenses

- Pearl itself has no license yet. All rights stay with its owner.
- Glisse: MIT, Copyright (c) 2026 Kelvin Zhang. It is in the package.
- React and Phosphor Icons: MIT. They are in the showcase.
- Ysabeau and Commissioner: SIL Open Font License.

All texts are in [`licenses/`](licenses).
