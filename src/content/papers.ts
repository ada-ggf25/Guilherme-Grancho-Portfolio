export interface PaperFigure {
  alt: string;
  width: number;
  height: number;
  /** Required by the license of the figure. */
  credit?: { before: string; label: string; href: string; after: string };
}

export interface Paper {
  /** Also the name of the images in public/images/papers. */
  slug: string;
  /** A hyphen that should not break a line is written as ‑. */
  title: string;
  /** My name as printed on the paper, between the other authors. */
  authors: { before?: string; me: string; after: string };
  venue: string;
  links: { label: string; href: string }[];
  figure: PaperFigure;
}

/** Ordered by the directions I want to pursue, not by date. */
export const papers: Paper[] = [
  {
    slug: "spikeagent",
    title:
      "SpikeAgent: automated curation of neural recordings with LLM agents",
    authors: {
      before: "Z. Lin, A. Marin-Llobet, J. Baek and others, including ",
      me: "G. G. D. Fernandes",
      after: ", and J. Liu",
    },
    venue: "Nature Neuroscience, accepted",
    links: [
      {
        label: "Project website",
        href: "https://arnaumarin.github.io/spikeagent/",
      },
      { label: "Code", href: "https://github.com/SpikeAgent/SpikeAgent" },
    ],
    figure: {
      alt: "Overview of SpikeAgent: the usual way of sorting neural signals, the agent’s parts, its user interface and an example task",
      width: 1266,
      height: 1280,
      credit: {
        before: "From the ",
        label: "2025 preprint",
        href: "https://doi.org/10.1101/2025.02.11.637754",
        after: ", CC BY",
      },
    },
  },
  {
    slug: "neural-decoders",
    title:
      "Keeping Neural Decoders Calibrated Session by Session with Learned Class-Conditional Conformal Prediction",
    authors: {
      me: "G. Grancho D. Fernandes",
      after: ", H. Shen, T. Tan, T. Davison, J. Liu",
    },
    venue: "In preparation, from my MSc thesis",
    links: [
      { label: "Code", href: "https://github.com/ada-ggf25/Conformal-BCI" },
    ],
    figure: {
      alt: "Heat map of firing rates for 22 neurons over 30 seconds",
      width: 1400,
      height: 771,
    },
  },
  {
    slug: "multi-objective",
    title:
      "Enhancing Multi-Objective Machine Learning with an Optimized Lexicographic Approach: Determining the Tolerance Threshold",
    authors: { me: "G. G. D. Fernandes", after: ", T. Medeiros" },
    venue: "ENIAC 2024",
    links: [
      { label: "Paper", href: "https://doi.org/10.5753/eniac.2024.245204" },
      { label: "Video", href: "https://www.youtube.com/watch?v=2PXVltl75NU" },
    ],
    figure: {
      alt: "Accuracy jumping between high and low values as tolerance grows",
      width: 866,
      height: 547,
    },
  },
  {
    slug: "wavefront-correction",
    title:
      "Bayesian Optimization and Convolutional Neural Networks for Zernike-Based Wavefront Correction in High Harmonic Generation",
    authors: {
      me: "G. Grancho D. Fernandes",
      after: ", D. Alexandrino, E. Silva, J. Matias, J. Pereira",
    },
    venue: "Preprint, arXiv 2025",
    links: [
      { label: "Paper", href: "https://arxiv.org/abs/2512.05127" },
      { label: "Video", href: "https://www.youtube.com/watch?v=2vLdLmBaT0Y" },
    ],
    figure: {
      alt: "Round beam image, brightest near its center",
      width: 998,
      height: 1000,
    },
  },
  {
    slug: "financial-torque",
    title:
      "The Financial Torque Hypothesis: Predicting Short‑Term Stock Price Movements Using LSTM Neural Networks",
    authors: {
      me: "G. Grancho D. Fernandes",
      after: ", V. V. R. Serpa Pereira",
    },
    venue: "Borsa İstanbul Review, accepted",
    links: [
      {
        label: "Preprint",
        href: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5288444",
      },
      { label: "Code", href: "https://github.com/ada-ggf25/Prometheus" },
      { label: "Video", href: "https://www.youtube.com/watch?v=f25aLdta0rI" },
    ],
    figure: {
      alt: "Price line from 2016 to 2024 in three colors",
      width: 1189,
      height: 590,
    },
  },
  {
    slug: "light-curves",
    title:
      "Classification of Transient Astronomical Object Light Curves Using LSTM Neural Networks",
    authors: {
      me: "G. Grancho D. Fernandes",
      after: ", M. A. Barroca, M. dos Santos, R. S. Oliveira",
    },
    venue: "Preprint, arXiv 2025",
    links: [
      { label: "Paper", href: "https://arxiv.org/abs/2511.17564" },
      { label: "Video", href: "https://www.youtube.com/watch?v=O9JhVDVGHME" },
    ],
    figure: {
      alt: "Brightness measurements over about 1,000 days in six filters",
      width: 838,
      height: 566,
    },
  },
  {
    slug: "ocean-floor",
    title:
      "Mapping the Layers of the Ocean Floor with a Convolutional Neural Network",
    authors: {
      me: "G. G. D. Fernandes",
      after: ", V. S. P. P. Oliveira, J. P. I. Astolfo",
    },
    venue: "Preprint, arXiv 2024",
    links: [
      { label: "Paper", href: "https://arxiv.org/abs/2412.05329" },
      { label: "Video", href: "https://www.youtube.com/watch?v=M8IC5wnn5l4" },
    ],
    figure: {
      alt: "Nine simulated cross sections of layered rock, colored by wave speed",
      width: 915,
      height: 827,
    },
  },
];
