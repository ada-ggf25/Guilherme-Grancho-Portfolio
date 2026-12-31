import { memo, useRef } from "react";
import { type Equation, equations } from "@/content/equations";
import { prefersReducedMotion } from "@/lib/canvas";
import type { LawId } from "@/lib/portrait/law";
import styles from "./EquationList.module.scss";

interface EquationListProps {
  active: LawId | null;
  onToggle: (equation: Equation) => void;
}

/** A column on wide screens, and a row that slides sideways on small ones. */
export const EquationList = memo(function EquationList({
  active,
  onToggle,
}: EquationListProps) {
  const list = useRef<HTMLUListElement>(null);

  const press = (equation: Equation, button: HTMLButtonElement) => {
    onToggle(equation);
    // Only the row scrolls. scrollIntoView would move the page as well.
    const row = list.current;
    if (!row) return;
    const spare = row.clientWidth - button.offsetWidth;
    row.scrollTo({
      left: button.offsetLeft - row.offsetLeft - spare / 2,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <ul ref={list} className={styles.list}>
      {equations.map((equation) => (
        <li key={equation.id}>
          <button
            type="button"
            aria-pressed={equation.id === active}
            aria-label={equation.name}
            onClick={(event) => press(equation, event.currentTarget)}
          >
            <math
              dangerouslySetInnerHTML={{
                __html: `<mstyle displaystyle="true">${equation.formula}</mstyle>`,
              }}
            />
          </button>
        </li>
      ))}
    </ul>
  );
});
