import { gaussian } from "../grid";
import { count, fixed, type Frame, type LawFactory } from "../law";
import { inFace, MAX_SIZE } from "../particles";

const temperature = ({ progress }: Frame) => 0.045 * 60 ** progress;

/**
 * The brighter a dot, the lower its energy. Its size follows its probability,
 * and it shakes with the square root of the temperature.
 */
export const boltzmann: LawFactory = ({ particles, calm }) => {
  const weight = (size: number, heat: number) =>
    Math.exp((Math.min(MAX_SIZE, size) - MAX_SIZE) / heat);

  return {
    update: ({ strength }) => !calm && strength > 0.01,
    place(particle, target, frame) {
      if (!inFace(particle)) return;
      const { strength, width } = frame;
      const heat = temperature(frame);
      const radius = MAX_SIZE * weight(particle.size, heat);
      target.radius += (radius - target.radius) * strength;
      if (calm) return;
      const shake = Math.sqrt(heat) * width * 0.0085 * strength;
      target.x += gaussian() * shake;
      target.y += gaussian() * shake;
    },
    describe(frame) {
      const heat = temperature(frame);
      let partition = 0;
      let weighted = 0;
      for (const particle of particles) {
        if (!inFace(particle)) continue;
        const share = weight(particle.size, heat);
        partition += share;
        weighted += share * Math.log(share);
      }
      // The exponential of the entropy: how many dots share the probability.
      const sharing = partition * Math.exp(-weighted / partition);
      return [
        `*kT* = ${fixed(heat)}`,
        `*Z* = ${count(partition)}`,
        `shared by about ${count(sharing)} dots`,
      ];
    },
  };
};
