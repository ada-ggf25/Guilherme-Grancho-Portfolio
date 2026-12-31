import { Fragment } from "react";
import styles from "./LiveNumbers.module.scss";

/** Sets *x* in italics and ~x~ as a subscript. */
function renderMarks(line: string) {
  return line.split(/(\*[^*]+\*|~[^~]+~)/).map((part, index) => {
    const inner = part.slice(1, -1);
    if (part.startsWith("*")) return <i key={index}>{inner}</i>;
    if (part.startsWith("~")) return <sub key={index}>{inner}</sub>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

/** The math behind the active equation, computed from the particles. */
export function LiveNumbers({ lines }: { lines: string[] }) {
  return (
    <p className={styles.numbers}>
      {lines.map((line, index) => (
        <span key={index}>{renderMarks(line)}</span>
      ))}
    </p>
  );
}
