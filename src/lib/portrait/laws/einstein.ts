import { fixed, type Frame, type LawFactory } from "../law";

/** The radius of the ring that light from straight behind the pointer forms. */
const ringRadius = ({ width, strength }: Frame) => width * 0.17 * strength;

/** Where light that starts at this distance from the lens is seen. */
const imageDistance = (distance: number, ring: number) =>
  (distance + Math.sqrt(distance ** 2 + 4 * ring ** 2)) / 2;

/** A heavy pointer bends the light of the dots behind it. */
export const einstein: LawFactory = () => ({
  place(_, target, frame) {
    const { pointerX, pointerY, strength } = frame;
    const ring = ringRadius(frame);
    const x = target.x - pointerX;
    const y = target.y - pointerY;
    const distance = Math.hypot(x, y) || 1;
    const image = imageDistance(distance, ring);
    target.x = pointerX + (x / distance) * image;
    target.y = pointerY + (y / distance) * image;
    const fromRing = (image - ring) / (ring * 0.35 + 1);
    target.radius *= 1 + 0.5 * Math.exp(-(fromRing ** 2)) * strength;
  },
  describe(frame) {
    const ring = ringRadius(frame);
    if (!ring) return [];
    const { pointerX, pointerY, width, height } = frame;
    const distance = Math.hypot(pointerX - width / 2, pointerY - height / 2);
    const closest = imageDistance(distance, ring);
    return [
      "light from the center of my face",
      `*b* = ${fixed(closest, 0)} px`,
      `*α* = ${fixed(ring ** 2 / closest, 0)} px`,
    ];
  },
});
