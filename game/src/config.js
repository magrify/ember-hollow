// Ember Hollow tuning: world size, day length, needs, costs and colours in one place.
// The view is a fixed 1280x720 logical window over a larger scrolling world.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 2000, height: 1400 };
export const STEP = 1 / 60;

export const PLAYER = {
  radius: 16,
  speed: 235,
  maxHealth: 100,
  maxHunger: 100,
  hungerPerSecond: 100 / 150,
  starveHealthPerSecond: 4,
  reach: 74,
  swingCooldown: 0.38,
  swingDamage: 34,
};

export const DAY = {
  seconds: 96,
  nightStarts: 0.56,
  dawnAt: 1.0,
  daysToWin: 3,
};

export const COSTS = {
  campfire: { wood: 5, stone: 3, label: 'Campfire' },
  wall: { wood: 4, stone: 0, label: 'Palisade wall' },
  shelter: { wood: 8, stone: 4, label: 'Lean-to shelter' },
};

export const WOLF = {
  radius: 15,
  speed: 118,
  health: 68,
  damagePerSecond: 11,
  fearRadius: 150,
};

export const PALETTE = {
  grassDay: '#5d8f4e',
  grassDark: '#4a7a3e',
  dirt: '#8a6b48',
  water: '#3e7ea6',
  tree: '#2e6b34',
  treeLight: '#3f8a44',
  trunk: '#6e4f2e',
  rock: '#8d9299',
  berry: '#c63d5e',
  wood: '#a9743c',
  fire: '#ff9a2e',
  night: 'rgba(8,12,38,0.52)',
  panel: 'rgba(16,20,16,0.78)',
  text: '#f2f0e4',
  muted: '#c9c4a8',
  health: '#d84a4a',
  hunger: '#e8a02e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'ember-hollow.best-days';
