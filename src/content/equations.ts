import type { LawId } from "@/lib/portrait/law";

export interface Equation {
  id: LawId;
  name: string;
  year: number;
  /** What it does to the portrait, and what the visitor can do. */
  hint: string;
  /** The formula in MathML, which browsers draw without a library. */
  formula: string;
}

/** In order of year, from physics to modern AI. Each one runs on the portrait. */
export const equations: Equation[] = [
  {
    id: "bayes",
    name: "Bayes’ theorem",
    year: 1763,
    hint: "I start as a guess. Move over me to collect evidence.",
    formula:
      "<mi>p</mi><mrow><mo>(</mo><mi>θ</mi><mo>|</mo><mi>x</mi><mo>)</mo></mrow><mo>∝</mo><mi>p</mi><mrow><mo>(</mo><mi>x</mi><mo>|</mo><mi>θ</mi><mo>)</mo></mrow><mi>p</mi><mrow><mo>(</mo><mi>θ</mi><mo>)</mo></mrow>",
  },
  {
    id: "navierStokes",
    name: "Navier and Stokes",
    year: 1845,
    hint: "Stir my face. Nobody has proved it always flows smoothly.",
    formula:
      "<msub><mo>∂</mo><mi>t</mi></msub><mi>u</mi><mo>+</mo><mi>u</mi><mo>·</mo><mo>∇</mo><mi>u</mi><mo>=</mo><mi>ν</mi><msup><mo>∇</mo><mn>2</mn></msup><mi>u</mi><mo>−</mo><mo>∇</mo><mi>p</mi>",
  },
  {
    id: "gradientDescent",
    name: "Gradient descent",
    year: 1847,
    hint: "Move right to raise the learning rate, until I diverge.",
    formula:
      "<mi>θ</mi><mo>←</mo><mi>θ</mi><mo>−</mo><mi>η</mi><mo>∇</mo><mi>L</mi><mrow><mo>(</mo><mi>θ</mi><mo>)</mo></mrow>",
  },
  {
    id: "boltzmann",
    name: "Boltzmann",
    year: 1868,
    hint: "When cold, only my brightest dots glow. Move right to heat me up.",
    formula:
      "<msub><mi>p</mi><mi>i</mi></msub><mo>=</mo><msup><mi>e</mi><mrow><mo>−</mo><msub><mi>E</mi><mi>i</mi></msub><mo>/</mo><mi>k</mi><mi>T</mi></mrow></msup><mo>/</mo><mi>Z</mi>",
  },
  {
    id: "einstein",
    name: "Einstein",
    year: 1915,
    hint: "Gravity bends light, and your pointer is very heavy.",
    formula:
      "<mi>α</mi><mo>=</mo><mn>4</mn><mi>G</mi><mi>M</mi><mo>/</mo><msup><mi>c</mi><mn>2</mn></msup><mi>b</mi>",
  },
  {
    id: "shannon",
    name: "Shannon",
    year: 1948,
    hint: "Every dot is sent as bits. Move right to flip more of them.",
    formula:
      "<mi>C</mi><mo>=</mo><mn>1</mn><mo>−</mo><mi>H</mi><mrow><mo>(</mo><mi>p</mi><mo>)</mo></mrow>",
  },
  {
    id: "nash",
    name: "Nash equilibrium",
    year: 1950,
    hint: "Dots change color until none gains by changing alone.",
    formula:
      "<msub><mi>u</mi><mi>i</mi></msub><mrow><mo>(</mo><msup><mi>s</mi><mo>∗</mo></msup><mo>)</mo></mrow><mo>≥</mo><msub><mi>u</mi><mi>i</mi></msub><mrow><mo>(</mo><msub><mi>s</mi><mi>i</mi></msub><mo>,</mo><msubsup><mi>s</mi><mrow><mo>−</mo><mi>i</mi></mrow><mo>∗</mo></msubsup><mo>)</mo></mrow>",
  },
  {
    id: "vonNeumann",
    name: "Von Neumann",
    year: 1951,
    hint: "Random darts draw my face. Move over it to start again.",
    formula:
      "<mi>u</mi><mo>≤</mo><mi>f</mi><mrow><mo>(</mo><mi>x</mi><mo>)</mo></mrow><mo>/</mo><mi>M</mi><mi>g</mi><mrow><mo>(</mo><mi>x</mi><mo>)</mo></mrow>",
  },
  {
    id: "turing",
    name: "Turing",
    year: 1952,
    hint: "The math behind animal stripes. Move over me to grow some.",
    formula:
      "<msub><mo>∂</mo><mi>t</mi></msub><mi>u</mi><mo>=</mo><mi>D</mi><msup><mo>∇</mo><mn>2</mn></msup><mi>u</mi><mo>+</mo><mi>f</mi><mrow><mo>(</mo><mi>u</mi><mo>,</mo><mi>v</mi><mo>)</mo></mrow>",
  },
  {
    id: "bellman",
    name: "Bellman",
    year: 1957,
    hint: "Your pointer is the reward, and its value spreads from dot to dot.",
    formula:
      '<mi>V</mi><mrow><mo>(</mo><mi>s</mi><mo>)</mo></mrow><mo>=</mo><msub><mtext>max</mtext><mi>a</mi></msub><mo stretchy="false">[</mo><mi>r</mi><mo>+</mo><mi>γ</mi><mi>V</mi><mo stretchy="false">(</mo><msup><mi>s</mi><mo>′</mo></msup><mo stretchy="false">)</mo><mo stretchy="false">]</mo>',
  },
  {
    id: "attention",
    name: "Attention",
    year: 2017,
    hint: "Point at a dot, and the dots most like it light up.",
    formula:
      "<mtext>softmax</mtext><mrow><mo>(</mo><mi>Q</mi><msup><mi>K</mi><mi>T</mi></msup><mo>/</mo><msqrt><msub><mi>d</mi><mi>k</mi></msub></msqrt><mo>)</mo></mrow><mi>V</mi>",
  },
  {
    id: "diffusion",
    name: "Diffusion model",
    year: 2020,
    hint: "Trained on one image. Move right to add noise.",
    formula:
      "<msub><mi>x</mi><mi>t</mi></msub><mo>=</mo><msqrt><msub><mover><mi>α</mi><mo>¯</mo></mover><mi>t</mi></msub></msqrt><msub><mi>x</mi><mn>0</mn></msub><mo>+</mo><msqrt><mrow><mn>1</mn><mo>−</mo><msub><mover><mi>α</mi><mo>¯</mo></mover><mi>t</mi></msub></mrow></msqrt><mi>ε</mi>",
  },
];
