import {
  Libertinus_Math,
  Libertinus_Sans,
  Libertinus_Serif,
} from "next/font/google";

// Next.js has no size data for a fallback of these fonts.
const text = Libertinus_Serif({
  variable: "--font-text",
  weight: ["400", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  adjustFontFallback: false,
});

const ui = Libertinus_Sans({
  variable: "--font-ui",
  weight: ["400", "700"],
  subsets: ["latin"],
  adjustFontFallback: false,
});

const math = Libertinus_Math({
  variable: "--font-math",
  weight: "400",
  adjustFontFallback: false,
});

export const fontVariables = [text, ui, math]
  .map((font) => font.variable)
  .join(" ");
