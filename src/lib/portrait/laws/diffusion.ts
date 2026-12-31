import { gaussian } from "../grid";
import { fixed, type Frame, type LawFactory } from "../law";

/** The share of the picture that is left, on a cosine schedule. */
const signal = ({ progress, strength }: Frame) =>
  Math.cos((Math.PI / 2) * progress * strength) ** 2;

/** The forward process: the picture fades into Gaussian noise. */
export const diffusion: LawFactory = ({ particles }) => {
  const noiseX = Float32Array.from(particles, gaussian);
  const noiseY = Float32Array.from(particles, gaussian);

  return {
    place({ id }, target, frame) {
      const { width, height } = frame;
      const picture = Math.sqrt(signal(frame));
      const noise = Math.sqrt(1 - signal(frame));
      const centerX = width / 2;
      const centerY = height / 2;
      target.x =
        centerX +
        (target.x - centerX) * picture +
        noiseX[id] * noise * width * 0.165;
      target.y =
        centerY +
        (target.y - centerY) * picture +
        noiseY[id] * noise * height * 0.15;
    },
    describe(frame) {
      const left = signal(frame);
      return [
        `*ᾱ* = ${fixed(left)}`,
        `*x* = ${fixed(Math.sqrt(left))} *x*~0~ + ${fixed(Math.sqrt(1 - left))} *ε*`,
      ];
    },
  };
};
