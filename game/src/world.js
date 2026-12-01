// Ember Hollow rules and state, with no drawing and no browser in it.
// A castaway keeps a hollow alive: gather wood, stone and berries, eat to
// hold hunger off, build a campfire, palisade walls and a lean-to shelter,
// and keep the night wolves off until dawn. Survive three nights to win.
// step() advances one fixed step and returns event flags for sound and text.

import { COSTS, DAY, PLAYER, WOLF, WORLD } from './config.js';

export const NODE_TREE = 'tree';
export const NODE_BUSH = 'bush';
export const NODE_ROCK = 'rock';

export const EVENT_GATHER = 1;
export const EVENT_EAT = 2;
export const EVENT_BUILD = 4;
export const EVENT_HIT = 8;
export const EVENT_WOLF_DOWN = 16;
export const EVENT_OVER = 32;
export const EVENT_WIN = 64;
export const EVENT_DAWN = 128;
export const EVENT_DENIED = 256;

function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

export function createWorld(random) {
  const nodes = [];
  const wolves = [];
  const builds = [];
  const player = {
    x: WORLD.width / 2, y: WORLD.height / 2, radius: PLAYER.radius,
    health: PLAYER.maxHealth, hunger: PLAYER.maxHunger,
    facing: 1, swing: 0, swingTimer: 0, gatherTimer: 0, gatherNode: null,
  };
  const inv = { wood: 0, stone: 0, berries: 2 };
  const state = {
    player, inv, nodes, wolves, builds,
    dayTime: 0.18, day: 1, elapsed: 0, gathered: 0, built: 0,
    wolvesDown: 0, nightSpawned: false, over: false, won: false,
    message: '', messageTimer: 0, swingFlash: 0,
  };

  function scatter(kind, count, amount) {
    for (let i = 0; i < count; i += 1) {
      nodes.push({
        kind, amount, maxAmount: amount, active: true,
        x: 70 + random() * (WORLD.width - 140),
        y: 70 + random() * (WORLD.height - 140),
        r: kind === NODE_TREE ? 30 : kind === NODE_ROCK ? 22 : 20,
        sway: random() * Math.PI * 2,
      });
    }
  }

  function reset() {
    nodes.length = 0; wolves.length = 0; builds.length = 0;
    scatter(NODE_TREE, 34, 3);
    scatter(NODE_BUSH, 20, 3);
    scatter(NODE_ROCK, 18, 3);
    player.x = WORLD.width / 2; player.y = WORLD.height / 2;
    player.health = PLAYER.maxHealth; player.hunger = PLAYER.maxHunger;
    player.swing = 0; player.swingTimer = 0; player.gatherTimer = 0; player.gatherNode = null;
    inv.wood = 0; inv.stone = 0; inv.berries = 2;
    state.dayTime = 0.18; state.day = 1; state.elapsed = 0;
    state.gathered = 0; state.built = 0; state.wolvesDown = 0;
    state.nightSpawned = false; state.over = false; state.won = false;
    state.message = 'Gather wood, stone and berries before dark.';
    state.messageTimer = 5;
  }

  function isNight() { return state.dayTime >= DAY.nightStarts; }

  function nearestNode() {
    let best = null; let bestD = PLAYER.reach;
    for (const n of nodes) {
      if (!n.active) continue;
      const d = dist(player, n) - n.r;
      if (d < bestD) { bestD = d; best = n; }
    }
    return best;
  }

  function nearestWolf() {
    let best = null; let bestD = PLAYER.reach + 26;
    for (const w of wolves) {
      if (!w.active) continue;
      const d = dist(player, w);
      if (d < bestD) { bestD = d; best = w; }
    }
    return best;
  }

  function canAfford(kind) {
    const c = COSTS[kind];
    return inv.wood >= c.wood && inv.stone >= c.stone;
  }

  function build(kind) {
    if (!canAfford(kind)) return EVENT_DENIED;
    const c = COSTS[kind];
    inv.wood -= c.wood; inv.stone -= c.stone;
    const spot = kind === 'campfire'
      ? { x: player.x + 44, y: player.y + 30 }
      : kind === 'shelter'
        ? { x: player.x - 58, y: player.y - 42 }
        : { x: player.x + player.facing * 52, y: player.y };
    builds.push({ kind, x: clamp(spot.x, 40, WORLD.width - 40), y: clamp(spot.y, 40, WORLD.height - 40), health: kind === 'wall' ? 60 : 999 });
    state.built += 1;
    state.message = c.label + ' built.';
    state.messageTimer = 3;
    if (kind === 'shelter') { player.health = Math.min(PLAYER.maxHealth, player.health + 18); }
    return EVENT_BUILD;
  }

  function eat() {
    if (inv.berries <= 0 || player.hunger > PLAYER.maxHunger - 4) return EVENT_DENIED;
    inv.berries -= 1;
    player.hunger = Math.min(PLAYER.maxHunger, player.hunger + 30);
    state.message = 'You eat a handful of berries.';
    state.messageTimer = 2.5;
    return EVENT_EAT;
  }

  function swing() {
    if (player.swingTimer > 0) return 0;
    player.swingTimer = PLAYER.swingCooldown;
    player.swing = 0.22;
    let events = 0;
    const w = nearestWolf();
    if (w) {
      w.health -= PLAYER.swingDamage;
      w.x += (w.x > player.x ? 1 : -1) * 20;
      events |= EVENT_HIT;
      if (w.health <= 0) { w.active = false; state.wolvesDown += 1; inv.berries += 1; events |= EVENT_WOLF_DOWN; state.message = 'Wolf down. You salvage a berry pouch.'; state.messageTimer = 3; }
    }
    return events;
  }

  function spawnWolves() {
    const count = 2 + state.day;
    for (let i = 0; i < count; i += 1) {
      const side = random() < 0.5 ? -1 : 1;
      wolves.push({
        active: true, health: WOLF.health, radius: WOLF.radius,
        x: clamp(player.x + side * (420 + random() * 260), 40, WORLD.width - 40),
        y: clamp(player.y + (random() - 0.5) * 520, 40, WORLD.height - 40),
        prowl: random() * Math.PI * 2,
      });
    }
    state.message = 'Night falls. Wolves are hunting. Stay near firelight.';
    state.messageTimer = 4;
  }

  function step(dt, move, actions) {
    let events = 0;
    if (state.over || state.won) return events;
    state.elapsed += dt;
    if (state.messageTimer > 0) state.messageTimer -= dt;
    if (player.swing > 0) player.swing -= dt;
    if (player.swingTimer > 0) player.swingTimer -= dt;
    state.swingFlash = Math.max(0, state.swingFlash - dt);

    const wasNight = isNight();
    state.dayTime += dt / DAY.seconds;
    if (state.dayTime >= DAY.dawnAt) {
      state.dayTime -= DAY.dawnAt;
      state.day += 1;
      state.nightSpawned = false;
      for (const w of wolves) w.active = false;
      wolves.length = 0;
      events |= EVENT_DAWN;
      if (state.day > DAY.daysToWin) {
        state.won = true; events |= EVENT_WIN;
        state.message = 'Dawn of day ' + DAY.daysToWin + ' survived. The hollow is yours.';
        return events;
      }
      state.message = 'Dawn of day ' + state.day + '. You made it through the night.';
      state.messageTimer = 4;
      for (const n of nodes) if (!n.active && random() < 0.6) { n.active = true; n.amount = n.maxAmount; }
    }
    if (!wasNight && isNight() && !state.nightSpawned) { state.nightSpawned = true; spawnWolves(); }

    // Movement, kept inside the world and out of the pond in the south west.
    player.x = clamp(player.x + move.x * PLAYER.speed * dt, 30, WORLD.width - 30);
    player.y = clamp(player.y + move.y * PLAYER.speed * dt, 30, WORLD.height - 30);
    if (move.x !== 0) player.facing = move.x > 0 ? 1 : -1;
    const moving = move.x !== 0 || move.y !== 0;

    // Hunger always ticks down; an empty belly eats into health.
    player.hunger = Math.max(0, player.hunger - PLAYER.hungerPerSecond * dt * (moving ? 1.25 : 1));
    if (player.hunger <= 0) player.health -= PLAYER.starveHealthPerSecond * dt;
    // A lit campfire nearby slowly warms and heals.
    const nearFire = builds.some((b) => b.kind === 'campfire' && dist(player, b) < 120);
    if (nearFire && player.hunger > 20) player.health = Math.min(PLAYER.maxHealth, player.health + 1.6 * dt);

    // Gather: hold the action near a node and it gives up one item at a time.
    const node = nearestNode();
    if (actions.gather && node && !moving) {
      if (player.gatherNode !== node) { player.gatherNode = node; player.gatherTimer = 0; }
      player.gatherTimer += dt;
      if (player.gatherTimer >= 0.55) {
        player.gatherTimer = 0;
        node.amount -= 1;
        if (node.kind === NODE_TREE) inv.wood += 1;
        else if (node.kind === NODE_ROCK) inv.stone += 1;
        else inv.berries += 1;
        state.gathered += 1;
        events |= EVENT_GATHER;
        state.message = node.kind === NODE_TREE ? 'Wood gathered.' : node.kind === NODE_ROCK ? 'Stone gathered.' : 'Berries gathered. Press Q to eat.';
        state.messageTimer = 2;
        if (node.amount <= 0) { node.active = false; player.gatherNode = null; }
      }
    } else { player.gatherNode = null; player.gatherTimer = 0; }

    if (actions.eat) events |= eat();
    if (actions.swing) events |= swing();
    if (actions.build) events |= build(actions.build);

    // Wolves close in at night, but they will not cross a campfire glow.
    for (const w of wolves) {
      if (!w.active) continue;
      w.prowl += dt * 2;
      const blockedByFire = builds.some((b) => b.kind === 'campfire' && dist(w, b) < WOLF.fearRadius && dist(player, b) < WOLF.fearRadius + 30);
      const d = dist(w, player);
      if (!blockedByFire && d > 30) {
        w.x += ((player.x - w.x) / (d || 1)) * WOLF.speed * dt;
        w.y += ((player.y - w.y) / (d || 1)) * WOLF.speed * dt;
      } else if (blockedByFire && d < 120) {
        w.x -= ((player.x - w.x) / (d || 1)) * WOLF.speed * 0.6 * dt;
        w.y -= ((player.y - w.y) / (d || 1)) * WOLF.speed * 0.6 * dt;
      }
      if (!blockedByFire && d < 34) {
        player.health -= WOLF.damagePerSecond * dt;
        if (Math.random() < dt * 2) events |= EVENT_HIT;
      }
      // Walls take the bite instead when a wolf is chewing one nearby.
      for (const b of builds) {
        if (b.kind === 'wall' && dist(w, b) < 36 && d >= 34) { b.health -= 14 * dt; }
      }
    }
    for (let i = builds.length - 1; i >= 0; i -= 1) if (builds[i].health <= 0) builds.splice(i, 1);

    if (player.health <= 0) {
      player.health = 0; state.over = true; events |= EVENT_OVER;
      state.message = 'The hollow goes dark.';
    }
    state.nearest = node;
    return events;
  }

  reset();
  return { state, reset, step, isNight, canAfford, nearestNode };
}
