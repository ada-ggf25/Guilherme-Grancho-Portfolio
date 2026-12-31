import { randomInt } from "../grid";
import { count, fixed, isNearPointer, type LawFactory } from "../law";
import { MAX_SIZE } from "../particles";

const DARTS_PER_FRAME = 1100;
const FRAMES = 420;

/** Rejection sampling: a dart counts when it lands under the photo's brightness. */
export const vonNeumann: LawFactory = ({ particles }) => {
  const thrown = new Uint32Array(particles.length);
  const accepted = new Uint32Array(particles.length);
  let age = 0;

  return {
    update({ moved }) {
      if (moved) age = 0;
      for (let dart = 0; dart < DARTS_PER_FRAME; dart++) {
        const { id, edge, size } = particles[randomInt(particles.length)];
        if (edge <= 0.05) continue;
        thrown[id]++;
        if (Math.random() * MAX_SIZE < size) accepted[id]++;
      }
      return age++ < FRAMES;
    },
    place({ id }, target, frame) {
      const { moved, width } = frame;
      if (moved && isNearPointer(target.x, target.y, frame, width * 0.17)) {
        thrown[id] = 0;
        accepted[id] = 0;
      }
      target.radius = thrown[id] ? (MAX_SIZE * accepted[id]) / thrown[id] : 0;
    },
    describe() {
      const sum = (values: Uint32Array) => values.reduce((a, b) => a + b, 0);
      const darts = sum(thrown);
      const hits = sum(accepted);
      return [
        `${count(darts)} darts`,
        `${count(hits)} accepted`,
        `${fixed(darts ? (hits / darts) * 100 : 0, 1)}% accepted`,
      ];
    },
  };
};
