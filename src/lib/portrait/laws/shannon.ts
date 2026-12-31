import { count, fixed, type Frame, type LawFactory } from "../law";
import { inFace, MAX_SIZE } from "../particles";

const SIZE_BITS = 3;
const COLOR_BITS = 2;
const BITS = SIZE_BITS + COLOR_BITS;
const TOP_LEVEL = 2 ** SIZE_BITS - 1;

const flipProbability = ({ progress, strength }: Frame) =>
  0.5 * progress * strength;

const entropy = (p: number) =>
  p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);

/** Every dot crosses a binary symmetric channel: three bits of size, two of color. */
export const shannon: LawFactory = ({ particles }) => {
  // A bit flips when the probability passes its own fixed draw.
  const draws = Float32Array.from({ length: particles.length * BITS }, () =>
    Math.random(),
  );

  return {
    place(particle, target, frame) {
      if (!inFace(particle)) return;
      const p = flipProbability(frame);
      const first = particle.id * BITS;
      let level = Math.round((target.radius / MAX_SIZE) * TOP_LEVEL);
      level = Math.min(TOP_LEVEL, level);
      for (let bit = 0; bit < SIZE_BITS; bit++) {
        if (draws[first + bit] < p) level ^= 1 << bit;
      }
      for (let bit = 0; bit < COLOR_BITS; bit++) {
        if (draws[first + SIZE_BITS + bit] < p) target.color ^= 1 << bit;
      }
      const received = (level / TOP_LEVEL) * MAX_SIZE;
      target.radius += (received - target.radius) * frame.strength;
    },
    describe(frame) {
      const p = flipProbability(frame);
      let flipped = 0;
      let sent = 0;
      for (const particle of particles) {
        if (!inFace(particle)) continue;
        sent += BITS;
        for (let bit = 0; bit < BITS; bit++) {
          if (draws[particle.id * BITS + bit] < p) flipped++;
        }
      }
      return [
        `*p* = ${fixed(p)}`,
        `*C* = 1 − *H*(${fixed(p)}) = ${fixed(1 - entropy(p))}`,
        `${count(flipped)} of ${count(sent)} bits flipped`,
      ];
    },
  };
};
