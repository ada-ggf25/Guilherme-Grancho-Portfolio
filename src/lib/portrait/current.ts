import type { PortraitEngine } from "./engine";

let current: PortraitEngine | null = null;

/** The portrait on the page, if any. The game borrows its particles. */
export const getPortrait = () => current;

export const setPortrait = (engine: PortraitEngine | null) => {
  current = engine;
};
