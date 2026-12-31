import { count, fixed, nearestParticle, type LawFactory } from "../law";
import { inFace, type Particle } from "../particles";

/** Dots are alike when their brightness and place are close. */
const likeness = (a: Particle, b: Particle) =>
  -(
    (a.light - b.light) ** 2 * 110 +
    ((a.homeX - b.homeX) ** 2 + (a.homeY - b.homeY) ** 2) * 3.5
  );

/** The dot under the pointer asks, and the dots most like it answer. */
export const attention: LawFactory = ({ particles }) => {
  let query: Particle | null = null;

  return {
    update(frame) {
      query = frame.strength > 0.004 ? nearestParticle(particles, frame) : null;
      return false;
    },
    place(particle, target, { strength }) {
      if (!query) return;
      const glow = 0.34 + 1.05 * Math.exp(likeness(particle, query));
      target.radius *= 1 + (glow - 1) * strength;
    },
    describe() {
      if (!query) return [];
      let compared = 0;
      let total = 0;
      let weighted = 0;
      let largest = 0;
      for (const particle of particles) {
        if (!inFace(particle)) continue;
        const score = likeness(particle, query);
        const weight = Math.exp(score);
        compared++;
        total += weight;
        weighted += weight * score;
        largest = Math.max(largest, weight);
      }
      // The exponential of the entropy: how many dots share the attention.
      const sharing = total * Math.exp(-weighted / total);
      return [
        `${count(compared)} dots compared`,
        `largest weight ${fixed((largest / total) * 100)}%`,
        `attention on about ${count(sharing)} dots`,
      ];
    },
  };
};
