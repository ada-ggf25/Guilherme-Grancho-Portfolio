import type { LawFactory, LawId } from "../law";
import { attention } from "./attention";
import { bayes } from "./bayes";
import { bellman } from "./bellman";
import { boltzmann } from "./boltzmann";
import { diffusion } from "./diffusion";
import { einstein } from "./einstein";
import { gradientDescent } from "./gradientDescent";
import { nash } from "./nash";
import { navierStokes } from "./navierStokes";
import { shannon } from "./shannon";
import { turing } from "./turing";
import { vonNeumann } from "./vonNeumann";

export const laws: Record<LawId, LawFactory> = {
  bayes,
  navierStokes,
  gradientDescent,
  boltzmann,
  einstein,
  shannon,
  nash,
  vonNeumann,
  turing,
  bellman,
  attention,
  diffusion,
};
