export interface TimelineEntry {
  date: string;
  /** Shown in bold before the text. */
  title?: string;
  text: string;
}

export interface TimelineSection {
  heading: string;
  entries: TimelineEntry[];
}
