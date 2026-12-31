import type { DetailedHTMLProps, HTMLAttributes } from "react";

// The types of React do not include MathML yet.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      math: DetailedHTMLProps<HTMLAttributes<MathMLElement>, MathMLElement>;
    }
  }
}
