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

## Design philosophy

Pearl started from a photo of warm light on a film of liquid. Each thing in the photo got one job on the screen, and nothing is there only to decorate.

1. **The film is the ground.** A page lies on one film that swirls all the time. Titles go on the bare film, and long text goes on glass.
2. **There is one light.** It sits behind the main action of the page, and only that action is gold. So the eye finds it first.
3. **Glass bends the film, and does not hide it.** You see the swirls behind a card, and the edge of the glass splits their light. Glass does not go on glass.
4. **Teal shows a value.** A check, a switch and a slider are teal, because they are on or have a level.
5. **The rainbows are calculated.** They have the colors of a real film of soap water. No component adds a rainbow or a gradient of its own.
6. **Words come first.** Where ink needs more contrast, the film gives way: it gets lighter by day and darker by night. A status has words and an icon, because color alone is not clear to all people.
7. **Things move as if they have weight.** Springs move the light and the controls, so nothing jumps. With reduced motion the film is still.

Pearl is for calm pages with few parts: a home, a room, a trip, a player or a timer. For dense work, set `calm` to 0.7 or more.

[`system/README.md`](system/README.md) turns these ideas into rules for color, type, glass and words.

## Palettes

There are two palettes with the same names: one for day, and one for a dark room. All values are in [`tokens.json`](tokens.json).

### Interface

| Color | Day | Night |
| --- | --- | --- |
| **Ink** `lg-foreground`<br>Text and icons on glass, and text on the bare film. | ![](docs/colors/0c1c21.svg) `#0c1c21` | ![](docs/colors/f5f1ea.svg) `#f5f1ea` |
| **Soft ink** `lg-muted`<br>Second lines and notes on glass. Do not use it on the bare film. | ![](docs/colors/2c3e44.svg) `#2c3e44` | ![](docs/colors/c3cccd.svg) `#c3cccd` |
| **Placeholder** `lg-placeholder`<br>Text and icons in an empty field. | ![](docs/colors/33464c.svg) `#33464c` | ![](docs/colors/d9e0df.svg) `#d9e0df` |
| **Gold** `gold`<br>The one main action of a page. | ![](docs/colors/f6cf98.svg) `#f6cf98` | ![](docs/colors/f3c98f.svg) `#f3c98f` |
| **On gold** `on_gold`<br>Text and icons on gold. | ![](docs/colors/2a1408.svg) `#2a1408` | ![](docs/colors/2a1408.svg) `#2a1408` |
| **Teal** `lg-fill`<br>Shapes that show a value: a check, a switch that is on, a slider and a bar. | ![](docs/colors/0d6275.svg) `#0d6275` | ![](docs/colors/1e8ea3.svg) `#1e8ea3` |
| **Teal ink** `teal_ink`<br>Words and icons in teal: the selected tab, and the icons of a sidebar. | ![](docs/colors/0a4553.svg) `#0a4553` | ![](docs/colors/93d5e1.svg) `#93d5e1` |
| **Focus ring** `lg-ring`<br>The line around the control that has the keyboard. | ![](docs/colors/0c1c21.svg) `#0c1c21` | ![](docs/colors/ffe3b8.svg) `#ffe3b8` |
| **Delete** `lg-destructive`<br>Glass of an action that deletes. Its label is white. | ![](docs/colors/c01f30.svg) `#c01f30` | ![](docs/colors/c9303f.svg) `#c9303f` |
| **Info** `tone_info`<br>Icon of a neutral message. | ![](docs/colors/1a548f.svg) `#1a548f` | ![](docs/colors/a5d0ff.svg) `#a5d0ff` |
| **Success** `tone_success`<br>Icon of a good result. | ![](docs/colors/14603f.svg) `#14603f` | ![](docs/colors/93e5ba.svg) `#93e5ba` |
| **Warning** `tone_warning`<br>Icon of a message that needs a look. | ![](docs/colors/7d4300.svg) `#7d4300` | ![](docs/colors/ffd27d.svg) `#ffd27d` |
| **Danger** `tone_danger`<br>Icon of a fault. | ![](docs/colors/a51f2f.svg) `#a51f2f` | ![](docs/colors/ffb0a8.svg) `#ffb0a8` |

The colors in the glass are transparent. They are in the same file, and their names start with `lg-glass`, `lg-field-glass` and `lg-surface`.

### Film

These colors belong to the GPU. Do not use them as a fill behind text.

| Color | Day | Night |
| --- | --- | --- |
| **Teal** `film_teal`<br>The cool sheets far from the light. | ![](docs/colors/7a9097.svg) `#7a9097` | ![](docs/colors/103540.svg) `#103540` |
| **Mauve** `film_mauve`<br>The grey sheets near the light. | ![](docs/colors/8d868b.svg) `#8d868b` | ![](docs/colors/1f2230.svg) `#1f2230` |
| **Pearl** `film_pearl`<br>The pale sheets, and the pastel share of each rainbow. | ![](docs/colors/d3c0ae.svg) `#d3c0ae` | ![](docs/colors/343846.svg) `#343846` |
| **Peach** `film_peach`<br>The sheets that the light warms. | ![](docs/colors/edc19c.svg) `#edc19c` | ![](docs/colors/4a3c4a.svg) `#4a3c4a` |
| **Gold** `film_gold`<br>The burst, the lines of light and the bubbles. | ![](docs/colors/f8dcae.svg) `#f8dcae` | ![](docs/colors/f3c98f.svg) `#f3c98f` |
| **Ember** `film_ember`<br>The outer part of the burst. | ![](docs/colors/e9a27a.svg) `#e9a27a` | ![](docs/colors/d98a5e.svg) `#d98a5e` |
| **Veil** `film_veil`<br>The film mixes it in where ink needs more contrast. | ![](docs/colors/f6f2ec.svg) `#f6f2ec` | ![](docs/colors/0c1a1f.svg) `#0c1a1f` |
| **Shade** `film_shade`<br>Brightness of the rainbows. White is full brightness. | ![](docs/colors/ffffff.svg) `#ffffff` | ![](docs/colors/9e9e9e.svg) `#9e9e9e` |
| **Lamp** `film_lamp`<br>Brightness of the burst and the lines of light. White is full brightness. | ![](docs/colors/ffffff.svg) `#ffffff` | ![](docs/colors/e7e7e7.svg) `#e7e7e7` |

### Rainbow

<img src="docs/rainbow.svg" alt="The colors of a film of soap water that gets thicker from left to right: black, silver, gold, purple, blue, green, yellow, pink and green again" width="100%">

The strip shows the light that a film of soap water reflects, from no thickness at the left to 750 nm at the right. `src/film/spectrum.ts` calculates it.
The rainbows of Pearl use the part above the line: from blue (230 nm) to coral (375 nm).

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

Pearl has the [MIT license](LICENSE), Copyright (c) 2026 andyqioe.

It contains work of other people, with these licenses:

- Glisse: MIT, Copyright (c) 2026 Kelvin Zhang. It is in the package.
- [Hash without Sine](https://www.shadertoy.com/view/4djSRW): MIT, Copyright (c) 2014 David Hoskins. The film makes its noise with these functions.
- React and Phosphor Icons: MIT. They are in the showcase.
- Ysabeau and Commissioner: SIL Open Font License.

Their texts are in [`licenses/`](licenses).
