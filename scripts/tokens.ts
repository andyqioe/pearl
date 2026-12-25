/** Writes the CSS of tokens.json. tokens.json is the only place for a value. */

interface Token {
  readonly name: string;
  /** One value for all themes, or a value for each theme. "{name}" is the value of another token. */
  readonly value: string | Readonly<Record<string, string>>;
}

interface TokenFamily {
  readonly tokens: readonly Token[];
}

/** The names in camelCase come from the Design System file format. */
interface TypeStyle {
  readonly name: string;
  readonly fontSize: string;
  readonly lineHeight: string | number;
  readonly fontWeight: number;
  readonly letterSpacing?: string;
}

interface FontFace {
  readonly family: string;
  readonly file: string;
  readonly weight: string;
  readonly style: string;
}

export interface TokenFile {
  readonly name: string;
  readonly color: TokenFamily & { readonly themes: readonly { readonly id: string }[] };
  readonly type: {
    readonly fonts: readonly FontFace[];
    readonly families: Readonly<Record<string, string>>;
    readonly groups: readonly { readonly family: string; readonly styles: readonly TypeStyle[] }[];
  };
  readonly spacing: TokenFamily;
  readonly radius: TokenFamily;
  readonly glass: TokenFamily;
  readonly film: TokenFamily;
}

const _ALIAS = /^\{(.+)\}$/;

function _pick_value({ value }: Token, theme: string): string {
  const text = typeof value === "string" ? value : value[theme]!;
  return text.replace(_ALIAS, "var(--$1)");
}

function _list_tokens(family: TokenFamily, theme: string): string {
  return family.tokens.map((token) => `  --${token.name}: ${_pick_value(token, theme)};`).join("\n");
}

function _write_face(face: FontFace): string {
  return `@font-face {
  font-family: "${face.family}";
  src: url("${face.file}") format("woff2");
  font-weight: ${face.weight};
  font-style: ${face.style};
  font-display: swap;
}`;
}

function _write_style(family: string, style: TypeStyle): string {
  const spacing = style.letterSpacing ? `\n  letter-spacing: ${style.letterSpacing};` : "";
  return `.${style.name} {
  font-family: var(--font-${family});
  font-size: ${style.fontSize};
  line-height: ${style.lineHeight};
  font-weight: ${style.fontWeight};${spacing}
}`;
}

/** A page has the theme of the system. data-theme on any element sets the theme of that part. */
export function write_tokens(file: TokenFile): string {
  const [day, night] = file.color.themes.map(({ id }) => id) as [string, string];
  const families = Object.entries(file.type.families).map(([key, stack]) => `  --font-${key}: ${stack};`);
  const fixed = [file.spacing, file.radius, file.glass, file.film].map((family) => _list_tokens(family, day));
  const styles = file.type.groups.flatMap((group) => group.styles.map((style) => _write_style(group.family, style)));
  return `/* ${file.name}. Generated from tokens.json. Do not edit. */

${file.type.fonts.map(_write_face).join("\n\n")}

:root,
[data-theme="${day}"] {
  color-scheme: ${day};
${_list_tokens(file.color, day)}
}

[data-theme="${night}"] {
  color-scheme: ${night};
${_list_tokens(file.color, night)}
}

@media (prefers-color-scheme: ${night}) {
  :root:not([data-theme]) {
    color-scheme: ${night};
${_list_tokens(file.color, night).replaceAll("  --", "    --")}
  }
}

:root {
${families.join("\n")}
${fixed.join("\n")}
}

${styles.join("\n\n")}
`;
}
