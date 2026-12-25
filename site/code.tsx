/** A block of code. It takes the focus, because a person with a keyboard must be able to scroll it. */

interface CodeProps {
  /** The name of the block for a screen reader. */
  readonly label: string;
  readonly text: string;
}

export function Code({ label, text }: CodeProps) {
  return <pre className="code" role="region" aria-label={label} tabIndex={0}><code>{text}</code></pre>;
}
