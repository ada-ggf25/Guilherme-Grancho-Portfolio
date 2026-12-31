import { Fragment } from "react";
import type { TimelineEntry } from "@/content/types";
import styles from "./Timeline.module.scss";

interface TimelineProps {
  entries: TimelineEntry[];
  /** "short" for single months, "long" for periods. */
  dates: "short" | "long";
}

export function Timeline({ entries, dates }: TimelineProps) {
  return (
    <dl className={styles.timeline} data-dates={dates}>
      {entries.map(({ date, title, text }) => (
        <Fragment key={`${date} ${title ?? ""} ${text}`}>
          <dt>{date}</dt>
          <dd>
            {title && (
              <>
                <b>{title}</b>,{" "}
              </>
            )}
            {text}
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}
