/** The showcase: all sections on one film. */

import { CheckCircleIcon, ListIcon, WarningIcon } from "@phosphor-icons/react";
import { Film, Menu, SegmentedControl, Toast, Toolbar, type FilmTune, type Tone } from "pearl-glass";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { Hero } from "./bath";
import { EngineNotes } from "./engine";
import { Gallery } from "./gallery";
import { Jobs } from "./jobs";
import { LensBench } from "./lens";
import { Setup } from "./setup";
import { ToolsContext, TuneContext, type PageTools } from "./tools";

/* ---- theme ---- */

enum Theme {
  LIGHT = "light",
  DARK = "dark",
}

const _THEME_ITEMS = [{ value: Theme.LIGHT, label: "Pearl" }, { value: Theme.DARK, label: "Night" }];
const _NIGHT_QUERY = "(prefers-color-scheme: dark)";
const _NARROW_QUERY = "(max-width: 860px)";

function _use_query(query: string): boolean {
  const subscribe = (refresh: () => void) => {
    const list = matchMedia(query);
    list.addEventListener("change", refresh);
    return () => list.removeEventListener("change", refresh);
  };
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches);
}

function _watch_theme(refresh: () => void): () => void {
  const observer = new MutationObserver(refresh);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** The reader or the viewer can mark a theme on the page. Without a mark, the system decides. */
function _use_theme(): Theme {
  const system_theme = _use_query(_NIGHT_QUERY) ? Theme.DARK : Theme.LIGHT;
  const mark = useSyncExternalStore(_watch_theme, () => document.documentElement.dataset.theme);
  return Object.values(Theme).find((theme) => theme === mark) ?? system_theme;
}

function _mark_theme(theme: string): void {
  document.documentElement.dataset.theme = theme;
}

/* ---- header ---- */

const _SECTIONS = [
  { id: "photo", label: "Photo" },
  { id: "components", label: "Components" },
  { id: "lens", label: "Lens" },
  { id: "engine", label: "Engine" },
  { id: "setup", label: "Setup" },
];
const _SECTION_LINKS = _SECTIONS.map(({ id, label }) => ({ label, href: `#${id}` }));
const _SECTION_ACTIONS = _SECTIONS.map(({ id, label }) => ({ label, onSelect: () => { location.hash = id; } }));

function _Header() {
  const theme = _use_theme();
  const is_narrow = _use_query(_NARROW_QUERY);
  const sections = is_narrow ? <Menu aria-label="Sections" icon={<ListIcon />} items={_SECTION_ACTIONS} align="start" /> : _SECTION_LINKS;
  return (
    <header className="bar">
      <Toolbar
        aria-label="Sections and theme"
        items={[
          [{ label: "Pearl", href: "#top" }],
          sections,
          "spacer",
          <SegmentedControl aria-label="Theme" items={_THEME_ITEMS} value={theme} onValueChange={_mark_theme} />,
        ]}
      />
    </header>
  );
}

/* ---- film ---- */

const _FIRST_TUNE: FilmTune = { warmth: 0.5, bubbles: 0.55, calm: 0, flow: 1 };

/** Sections with much text need a calm film. The section in the middle of the window decides. */
function _use_calm(change_film: PageTools["change_film"]): void {
  useEffect(() => {
    const watch = new IntersectionObserver((entries) => {
      const entered = entries.find((entry) => entry.isIntersecting);
      if (entered) change_film({ calm: Number((entered.target as HTMLElement).dataset.calm) });
    }, { rootMargin: "-45% 0px -45% 0px" });
    document.querySelectorAll("[data-calm]").forEach((section) => watch.observe(section));
    return () => watch.disconnect();
  }, []);
}

/* ---- page ---- */

interface Notice {
  readonly text: string;
  readonly tone: Tone;
}

const _NOTICE_ICONS: Readonly<Partial<Record<Tone, ReactNode>>> = { success: <CheckCircleIcon />, warning: <WarningIcon /> };

function _Foot() {
  return (
    <footer className="band foot">
      <p className="pearl_veil">Components: <a href="https://glisse.kelvinzhang.ca/">Glisse</a> by Kelvin Zhang, MIT license. Typefaces: Ysabeau and Commissioner, SIL Open Font License. Icons: Phosphor, MIT license. All names and numbers in the bath screens are samples.</p>
    </footer>
  );
}

/** The page itself does not render again when the film or the message changes. */
function _Stage({ children }: { readonly children: ReactNode }) {
  const [tune, set_tune] = useState(_FIRST_TUNE);
  const [is_stopped, stop_film] = useState(false);
  const [notice, set_notice] = useState<Notice>({ text: "", tone: "success" });
  const [has_notice, show_notice] = useState(false);
  const tools = useMemo<PageTools>(() => ({
    change_film: (change) => set_tune((now) => ({ ...now, ...change })),
    stop_film,
    notify: (text, tone) => {
      set_notice({ text, tone });
      show_notice(true);
    },
  }), []);
  _use_calm(tools.change_film);
  return (
    <ToolsContext.Provider value={tools}>
      <TuneContext.Provider value={tune}>
        <Film {...tune} flow={is_stopped ? 0 : tune.flow}>
          {children}
          <Toast open={has_notice} onOpenChange={show_notice} tone={notice.tone} icon={_NOTICE_ICONS[notice.tone]}>{notice.text}</Toast>
        </Film>
      </TuneContext.Provider>
    </ToolsContext.Provider>
  );
}

export function Page() {
  return (
    <_Stage>
      <_Header />
      <main id="top">
        <Hero />
        <Jobs />
        <Gallery />
        <LensBench />
        <EngineNotes />
        <Setup />
      </main>
      <_Foot />
    </_Stage>
  );
}
