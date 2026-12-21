// Shared, page-provided progress values for scenes (e.g. the scroll-driven Climb).
export const ext: Record<string, () => number> = {};
export const setExt = (name: string, fn: () => number) => (ext[name] = fn);
