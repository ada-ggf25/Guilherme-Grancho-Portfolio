import { clamp, gaussian } from "../grid";
import { fixed, type Frame, type LawFactory } from "../law";

const FRAMES_PER_STEP = 6;
const LIMIT = 0.42;

const learningRate = ({ inside, progress }: Frame) =>
  inside ? 0.04 + 3.4 * progress : 0.35;

/**
 * Every dot minimizes its squared distance to home. The curvature differs from
 * dot to dot, so the first ones diverge when the learning rate passes 2.
 */
export const gradientDescent: LawFactory = ({ particles }) => {
  const startX = Float32Array.from(particles, () => gaussian() * 0.2);
  const startY = Float32Array.from(particles, () => gaussian() * 0.2);
  const curvature = Float32Array.from(
    particles,
    () => 0.55 + 0.45 * Math.random(),
  );
  const x = new Float32Array(particles.length);
  const y = new Float32Array(particles.length);

  return {
    update(frame) {
      if (frame.inside && frame.previousStrength < 0.03) {
        x.set(startX);
        y.set(startY);
      }
      if (frame.tick % FRAMES_PER_STEP !== 0) return true;

      const rate = learningRate(frame);
      const step = (offset: number, id: number) => {
        // A tiny kick, so that dots already at the minimum can diverge too.
        const kick = rate > 1.6 ? 0.004 * (Math.random() - 0.5) : 0;
        const next = offset * (1 - rate * curvature[id]) + kick;
        return clamp(next, -LIMIT, LIMIT);
      };
      let moving = false;
      for (const { id } of particles) {
        x[id] = step(x[id], id);
        y[id] = step(y[id], id);
        if (Math.abs(x[id]) + Math.abs(y[id]) > 0.002) moving = true;
      }
      return moving;
    },
    place({ id }, target, { width, height }) {
      target.x += x[id] * width;
      target.y += y[id] * height;
    },
    describe(frame) {
      const rate = learningRate(frame);
      let loss = 0;
      for (const { id } of particles) loss += x[id] ** 2 + y[id] ** 2;
      loss /= particles.length;
      return [
        `*η* = ${fixed(rate)}`,
        `*L*(*θ*) = ${fixed(loss, 4)}`,
        rate > 2 ? "diverging" : loss > 1e-5 ? "converging" : "converged",
      ];
    },
  };
};
