/** All components, each one live and with its code. */

import { CodeIcon, CopyIcon } from "@phosphor-icons/react";
import { Button, Modal, Tip } from "pearl-glass";
import { memo, useCallback, useState } from "react";
import { LESSONS } from "pearl:guide";
import { CARD_NAMES, Group, read_card, type CardName } from "../guide/cards";
import { Code } from "./code";
import { copy_text, use_tools } from "./tools";

/** The film is behind this page, so the page does not need another one as an example. */
const _SHOWN_NAMES = CARD_NAMES.filter((name) => !read_card(name).has_film);
const _OWN_COUNT = CARD_NAMES.filter((name) => read_card(name).is_own).length;
const _GLISSE_COUNT = CARD_NAMES.length - _OWN_COUNT;

interface EntryProps {
  readonly name: CardName;
  readonly onShow: (name: CardName) => void;
}

/** The memo keeps all examples as they are when the reader opens the code of one. */
const _Entry = memo(function _Entry({ name, onShow }: EntryProps) {
  const { summary, Example } = LESSONS[name]!;
  const { is_own = false, is_wide = false } = read_card(name);
  return (
    <article className="entry" id={`part_${name}`} data-wide={is_wide || undefined} aria-label={name}>
      <header>
        <h4 className="entry_name pearl_veil">{name}{is_own && <span className="text_note"> made by Pearl</span>}</h4>
        <Tip text="Show the code">
          <Button size="md" icon={<CodeIcon />} aria-label={`Show the code of ${name}`} onClick={() => onShow(name)} />
        </Tip>
      </header>
      <p className="text_note pearl_veil">{summary}</p>
      <div className="entry_stage"><Example /></div>
    </article>
  );
});

function _find_names(group: Group): readonly CardName[] {
  return _SHOWN_NAMES.filter((name) => read_card(name).group === group);
}

export function Gallery() {
  const { notify } = use_tools();
  const [shown, set_shown] = useState<CardName>("Glass");
  const [is_open, set_open] = useState(false);
  const { code } = LESSONS[shown]!;
  const show_code = useCallback((name: CardName) => {
    set_shown(name);
    set_open(true);
  }, []);
  const copy_code = () => copy_text(code, `The code of ${shown} is on the clipboard.`, notify);
  return (
    <section className="band" id="components" data-calm="0.45" aria-labelledby="components_title">
      <div className="band_words pearl_veil">
        <h2 className="text_title" id="components_title">The components are Glisse</h2>
        <p>{_GLISSE_COUNT} of them are the real components of <a href="https://glisse.kelvinzhang.ca/">Glisse</a>, with its springs, its keys and its lens. Pearl adds the film and {_OWN_COUNT - 1} parts that Glisse does not have.</p>
      </div>
      {Object.values(Group).map((group) => (
        <section key={group} className="group" aria-labelledby={`group_${group}`}>
          <h3 className="text_heading pearl_veil" id={`group_${group}`}>{group}</h3>
          <div className="entries">
            {_find_names(group).map((name) => <_Entry key={name} name={name} onShow={show_code} />)}
          </div>
        </section>
      ))}
      <Modal
        className="code_modal"
        open={is_open}
        onOpenChange={set_open}
        title={shown}
        footer={<Button variant="filled" icon={<CopyIcon />} onClick={copy_code}>Copy the code</Button>}
      >
        <Code label={`Code of ${shown}`} text={code} />
      </Modal>
    </section>
  );
}
