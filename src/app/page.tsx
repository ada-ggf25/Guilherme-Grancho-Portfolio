import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Introduction } from "@/components/Introduction";
import { PaperList } from "@/components/PaperList";
import { Section } from "@/components/Section";
import { Timeline } from "@/components/Timeline";
import { news } from "@/content/news";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <Hero>
        <Introduction />
      </Hero>
      <Section id="news" heading="News">
        <Timeline entries={news} dates="short" />
      </Section>
      <PaperList />
    </>
  );
}
