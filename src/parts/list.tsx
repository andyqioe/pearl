/** Rows of one kind on one piece of glass. */

import { Glass } from "glisse";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

export interface ListItem {
  label: ReactNode;
  /** A second line that says more. */
  note?: ReactNode;
  icon?: ReactNode;
  /** A control or a value at the end of the row. */
  trailing?: ReactNode;
}

export interface ListProps extends Omit<HTMLAttributes<HTMLUListElement>, "children"> {
  items: readonly ListItem[];
}

function _render_row({ label, note, icon, trailing }: ListItem, index: number) {
  return (
    <li key={index}>
      {icon}
      <span className="pearl_words">
        <span className="pearl_name">{label}</span>
        {note && <span className="pearl_note">{note}</span>}
      </span>
      {trailing}
    </li>
  );
}

/** `className` and `style` go to the glass. All other props go to the list on it. */
export const List = forwardRef<HTMLUListElement, ListProps>(function List({ items, className = "", style, ...props }, ref) {
  return (
    <Glass className={`pearl_list ${className}`} style={style}>
      <ul ref={ref} {...props}>{items.map(_render_row)}</ul>
    </Glass>
  );
});
