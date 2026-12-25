/** The components in the order of the pages. Each one has an example and a README in its folder. */

/* Node runs the build scripts without a compiler, and it cannot run an `enum`. A constant object with a type has the same use. */

export const Group = {
  SURFACES: "Surfaces",
  ACTIONS: "Actions",
  INPUT: "Input",
  NAVIGATION: "Navigation",
  STATUS: "Status",
  OVERLAYS: "Overlays",
} as const;
export type Group = (typeof Group)[keyof typeof Group];

/** What the card on the design system page does at its start, so that it shows the open part. */
export const Opening = {
  NONE: "none",
  CLICK: "click",
  HOVER: "hover",
} as const;
export type Opening = (typeof Opening)[keyof typeof Opening];

export interface Card {
  readonly group: Group;
  /** Height that the content needs on the design system page, in px. */
  readonly height: number;
  /** Pearl has made this component. All others are from Glisse. */
  readonly is_own?: boolean;
  /** The content needs the full width of its place. */
  readonly is_wide?: boolean;
  /** The example brings its own film. */
  readonly has_film?: boolean;
  readonly opening?: Opening;
}

export const CARDS = {
  Film: { group: Group.SURFACES, height: 260, is_own: true, has_film: true },
  Glass: { group: Group.SURFACES, height: 290, is_wide: true },
  ScrollArea: { group: Group.SURFACES, height: 320, is_wide: true },
  List: { group: Group.SURFACES, height: 270, is_own: true, is_wide: true },
  Button: { group: Group.ACTIONS, height: 160, is_wide: true },
  Menu: { group: Group.ACTIONS, height: 240, opening: Opening.CLICK },
  ContextMenu: { group: Group.ACTIONS, height: 260, is_wide: true },
  Input: { group: Group.INPUT, height: 240, is_wide: true },
  SearchField: { group: Group.INPUT, height: 120, is_wide: true },
  TextArea: { group: Group.INPUT, height: 160, is_own: true, is_wide: true },
  Field: { group: Group.INPUT, height: 470, is_own: true, is_wide: true },
  Select: { group: Group.INPUT, height: 120 },
  Combobox: { group: Group.INPUT, height: 260, is_wide: true, opening: Opening.CLICK },
  Checkbox: { group: Group.INPUT, height: 270, is_wide: true },
  RadioGroup: { group: Group.INPUT, height: 210, is_wide: true },
  Switch: { group: Group.INPUT, height: 250, is_wide: true },
  Slider: { group: Group.INPUT, height: 270, is_wide: true },
  Stepper: { group: Group.INPUT, height: 150, is_wide: true },
  SegmentedControl: { group: Group.INPUT, height: 120 },
  Toolbar: { group: Group.NAVIGATION, height: 120, is_wide: true },
  Sidebar: { group: Group.NAVIGATION, height: 340, is_wide: true },
  TabBar: { group: Group.NAVIGATION, height: 140 },
  Progress: { group: Group.STATUS, height: 220, is_wide: true },
  Spinner: { group: Group.STATUS, height: 120 },
  Chip: { group: Group.STATUS, height: 140, is_own: true, is_wide: true },
  Toast: { group: Group.STATUS, height: 200, is_own: true, opening: Opening.CLICK },
  Tip: { group: Group.STATUS, height: 170, is_own: true, opening: Opening.HOVER },
  Dialog: { group: Group.OVERLAYS, height: 300, opening: Opening.CLICK },
  Modal: { group: Group.OVERLAYS, height: 600, opening: Opening.CLICK },
  Sheet: { group: Group.OVERLAYS, height: 360, opening: Opening.CLICK },
} as const satisfies Readonly<Record<string, Card>>;

export type CardName = keyof typeof CARDS;

export const CARD_NAMES = Object.keys(CARDS) as readonly CardName[];

export function read_card(name: CardName): Card {
  return CARDS[name];
}
