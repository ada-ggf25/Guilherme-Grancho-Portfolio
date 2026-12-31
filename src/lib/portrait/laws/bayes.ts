import { gaussian } from "../grid";
import { fixed, isNearPointer, type LawFactory } from "../law";
import { inFace } from "../particles";

/** Every dot starts as a wide guess and narrows with the evidence it collects. */
export const bayes: LawFactory = ({ particles }) => {
  const evidence = new Float32Array(particles.length);
  const errorX = Float32Array.from(particles, gaussian);
  const errorY = Float32Array.from(particles, gaussian);
  const deviation = (amount: number) => 1 / Math.sqrt(1 + amount);

  return {
    place({ id }, target, frame) {
      const { width, height, inside } = frame;
      if (inside && isNearPointer(target.x, target.y, frame, width * 0.15)) {
        evidence[id] += 1.1;
      }
      const sigma = deviation(evidence[id]);
      target.x += errorX[id] * sigma * width * 0.085;
      target.y += errorY[id] * sigma * height * 0.07;
    },
    describe() {
      const face = particles.filter(inFace);
      const total = face.reduce((sum, { id }) => sum + evidence[id], 0);
      const mean = total / face.length;
      return [
        `evidence *n* = ${fixed(mean, 1)} per dot`,
        `*σ* = 1/√(1 + *n*) = ${fixed(deviation(mean))}`,
      ];
    },
  };
};
