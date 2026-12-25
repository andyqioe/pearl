The material itself, for a card or a panel.

- Give it a `border-radius`, or the class `pearl_card`. The class sets the radius, the padding and a grid with a gap.
- Leave `variant` out for a card with text. Use `regular` for long text, because it blurs more.
- Use `clear` only for large, bold content over the film, such as one number.
- The glass takes its shape from `border-radius`. Do not cut it with `clip-path` or with a parent that hides its overflow.
- Glass on glass is only a faint layer. Do not put a card in a card.
- `interactive` makes the glass answer a press. `tint` colors it.
