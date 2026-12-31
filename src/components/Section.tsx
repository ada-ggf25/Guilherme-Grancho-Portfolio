import styles from "./Section.module.scss";

interface SectionProps {
  id?: string;
  heading: string;
  /** Less space above and below. */
  compact?: boolean;
  children: React.ReactNode;
}

/** A heading in the side column and its content next to it. */
export function Section({ id, heading, compact, children }: SectionProps) {
  return (
    <section id={id} className={styles.section} data-compact={compact}>
      <h2>{heading}</h2>
      {children}
    </section>
  );
}
