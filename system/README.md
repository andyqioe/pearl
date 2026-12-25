Pearl puts the components of [Glisse](https://glisse.kelvinzhang.ca/) on a thin film of soap water with one warm light. The glass bends the film. Use it for calm screens with few parts: a home, a room, a trip, a player, a timer.

The [repository](https://github.com/andyqioe/pearl) has the code, and a showcase with a sample screen, all components, and controls for the lens.

## Four parts, four jobs

Each part of the source photo has one job. Keep it that way.

- **The film is the ground.** Put each page in one `Film`. Titles go on the bare film. Long text goes on `Glass`.
- **The burst is the one light.** It sits behind the filled button. Use `variant="filled"` one time for each view.
- **The edge of the glass splits the light.** It makes the thin rainbow of the photo. Do not draw rainbows or gradients yourself.
- **Teal shows a value.** All that is on or done is teal: a check, a switch, a slider, a bar.

## Which component

| Task | Component |
| --- | --- |
| Group text and controls | `Glass` with the class `pearl_card` |
| Show rows of one kind | `List` |
| Start an action | `Button`, and `Menu` for more actions |
| Name a control and show its value | `Field` |
| Choose one of two to five | `SegmentedControl` |
| Choose one of more | `Select`, and `Combobox` when a person must search |
| Choose some | `Checkbox` |
| Turn a setting on or off | `Switch` |
| Move between places | `TabBar` on a phone, `Sidebar` or `Toolbar` in a wide window |
| Ask one question | `Dialog` |
| Show a form or long content | `Modal` |
| Change settings while the page stays in view | `Sheet` |
| Tell a result | `Toast`, and `Chip` for a status that stays |

`Film`, `List`, `Field`, `TextArea`, `Chip`, `Tip` and `Toast` are from Pearl, because Glisse does not have them. All others are the components of Glisse.

## Words

- Write short sentences with common words. Use the active voice.
- Use sentence case for titles, buttons and tabs: "Start soak", not "Start Soak".
- Start a button label with a verb and name the action: "Drain the tub", not "OK".
- Give a value its unit, with a space: "38 °C", "24 min", "180 l".
- Tell the person what happens: "The tub starts to drain. You cannot fill it again for ten minutes."
- Do not use emoji or exclamation marks.

## Color

- Set text and icons in `lg-foreground`. Use `lg-muted` only for notes on glass, never on the bare film.
- Set text on `gold` in `on_gold`. Only the filled button is gold.
- `lg-fill` is teal for shapes. For words and icons in teal, use `teal_ink`.
- A link in text has the color of the text and a line below it.
- `lg-ring` is the focus ring: 2 px, solid, 2 px from the edge.
- `tone_info`, `tone_success`, `tone_warning` and `tone_danger` color the icon of a message. Set them with the prop `tone`. Color never carries a message alone, so add words.
- The colors with `film_` belong to the GPU. Do not use them as a fill behind text.

There are two themes. Pearl (`light`) is for day. Night (`dark`) is for a dark room. Set one with `data-theme` on `<html>`. In the package, the system of the person decides when there is no `data-theme`.

## Type

- Ysabeau is for titles: `text_display` one time for each page, `text_title` for a section, `text_heading` for a card.
- Commissioner is for all other text: `text_body`, `text_label` and `text_note`.
- For a title or a short text on the bare film, add the class `pearl_veil`. It puts a soft veil of `word_veil` behind the words.
- Keep a line of text below 65 characters.

## Glass

- Glass takes its shape from `border-radius`. Use `radius_card` for cards.
- Do not put a card in a card. Glass on glass is only a faint layer.
- Use `variant="clear"` only over the film, for one large number or a short title.
- `lg-glass-bend` and `lg-glass-dispersion` change the lens. Change them for the page, not for one card.
- Do not add a blur, a shadow or a border of your own.

## Space and shape

- Use `space_1` to `space_8` for all gaps. Cards have `space_5` inside and between them. Sections have `space_8` between them.
- A control is 28, 32 or 40 px high. Set `size` to `sm`, `md` or `lg`, and do not set a height.

## Motion

- Glisse moves its components with springs. The light travels slowly to the next filled button.
- `flow` sets the speed of the film. Use 0 behind work that needs attention. Then the film rests between changes.
- `calm` takes away contrast from the film. Use 0.4 to 0.7 behind dense screens.
- With reduced motion the film is still, and the components move less.

## Icons

Use [Phosphor Icons](https://phosphoricons.com), regular weight. Pass an icon in the prop `icon`, and the component sets its size and its color. A button with only an icon needs an `aria-label` and a `Tip`.

## Contrast and keys

- The film holds a contrast of 4.5 to 1 for `lg-foreground`. By night it does not hold it near the light. Put words that are near the light on glass, or give them the class `pearl_veil`.
- By night the glass is dark enough for a contrast of 4.5 to 1 with `lg-foreground`, also in front of the light.
- The setting "more contrast" of the system gives 10 to 1, also near the light.
- All components have names, states and keys for people who use a keyboard or a screen reader. Put each control in a `Field`, or give it an `aria-label`.

## Use it in a page

In a project with a build step:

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

In a page without a build step, set `data-theme` on `<html>`. Load `tokens.css`, `components/bundle.css`, the two files in `components/lib`, and `components/bundle.js`. Then all components are in `window.Pearl`:

```html
<div id="root"></div>
<script>
  const { Button, Film } = Pearl;
  const button = React.createElement(Button, { variant: "filled" }, "Start soak");
  ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(Film, null, button));
</script>
```

## Limits

- The components need React 18 or newer.
- The glass bends the film. It does not bend the text or the pictures of the page.
- Without WebGL2 the film is a still picture in CSS, and the glass blurs it.
- Each film uses one GPU context, and Glisse uses one for the page. A browser allows about 16, so use one film for each page.
