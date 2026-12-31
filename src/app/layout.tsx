import type { Metadata, Viewport } from "next";
import { SiteShell } from "@/components/SiteShell";
import { profiles, site } from "@/content/site";
import { fontVariables } from "./fonts";
import "./globals.scss";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s, ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#062e36",
};

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: "Research Fellow",
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Harvard School of Engineering and Applied Sciences",
  },
  sameAs: Object.values(profiles),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables} data-scroll-behavior="smooth">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
        />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
