import type { Metadata } from "next";
import { Section } from "@/components/Section";
import { Timeline } from "@/components/Timeline";
import { background } from "@/content/background";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "Background",
  description:
    "Education, research, teaching, industry, talks and awards of Guilherme Grancho.",
  alternates: { canonical: "/background" },
};

export default function BackgroundPage() {
  return (
    <div className={styles.page}>
      <h1>Background</h1>
      {background.map(({ heading, entries }) => (
        <Section key={heading} heading={heading} compact>
          <Timeline entries={entries} dates="long" />
        </Section>
      ))}
    </div>
  );
}
