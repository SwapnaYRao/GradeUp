// Mounts the Grade UP 3D scenes found on the page. Each scene is code-split and loads only when near the viewport.
import { mountAll } from './stage';

import { ext } from './ext';

mountAll(
  {
    hero: () => import('./scenes/hero'),
    journey: () => import('./scenes/journey'),
    design: () => import('./scenes/design'),
    world: () => import('./scenes/world'),
    growth: () => import('./scenes/growth'),
    climb: () => import('./scenes/climb'),
  },
  {
    hero: { staticProgress: 0.5 },
    climb: { ext: () => ext.climb?.() ?? 0, staticExt: 4 },
    design: { staticProgress: 0.6 },
    growth: { staticProgress: 0.7 },
  },
);
