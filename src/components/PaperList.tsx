import { type Paper, papers } from "@/content/papers";
import { PaperFigure } from "./PaperFigure";
import styles from "./PaperList.module.scss";

/** Keeps the initials of a name on one line. */
const keepInitials = (names: string) =>
  names.replace(/\b([A-Z]\.) (?=[A-Z])/g, "$1\u00a0");

function PaperRow({ slug, title, authors, venue, links, figure }: Paper) {
  return (
    <article className={styles.paper}>
      <PaperFigure slug={slug} title={title} figure={figure} />
      <div className={styles.text}>
        <h3>{title}</h3>
        <p className={styles.authors}>
          {authors.before && keepInitials(authors.before)}
          <b>{keepInitials(authors.me)}</b>
          {keepInitials(authors.after)}
        </p>
        <p className={styles.venue}>{venue}</p>
        <p className={styles.links}>
          {links.map(({ label, href }) => (
            <a key={label} href={href} aria-label={`${label}: ${title}`}>
              {label}
            </a>
          ))}
        </p>
      </div>
    </article>
  );
}

export function PaperList() {
  return (
    <section id="papers" className={styles.papers}>
      <h2>Papers</h2>
      <div className={styles.list}>
        {papers.map((paper) => (
          <PaperRow key={paper.slug} {...paper} />
        ))}
      </div>
    </section>
  );
}
