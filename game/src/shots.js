// Screenshot scenes behind ?shot=day|gather|night|built.
// Each one sets a real state of the game by hand (time of day, inventory,
// builds and wolves placed the way play places them), so the frame is the
// game itself: day shows the hollow and the needs, gather shows a harvest
// in progress, night shows wolves held off by a built campfire, and built
// shows the finished camp at dawn with a stocked inventory.

import { SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  const s = world.state;
  world.reset();
  if (name === 'gather') {
    s.dayTime = 0.3;
    s.inv.wood = 4; s.inv.stone = 2; s.inv.berries = 3;
    s.gathered = 9;
    const tree = s.nodes.find((n) => n.kind === 'tree');
    if (tree) { s.player.x = tree.x + 52; s.player.y = tree.y + 10; s.player.gatherNode = tree; s.player.gatherTimer = 0.32; tree.amount = 2; }
    s.message = 'Wood gathered.'; s.messageTimer = 99;
    return { screen: SCREEN_PLAY, best: 1 };
  }
  if (name === 'night') {
    s.dayTime = 0.78;
    s.day = 1;
    s.inv.wood = 2; s.inv.stone = 1; s.inv.berries = 2;
    s.gathered = 14; s.built = 1;
    s.player.hunger = 57; s.player.health = 82;
    s.builds.push({ kind: 'campfire', x: s.player.x + 52, y: s.player.y + 34, health: 999 });
    s.builds.push({ kind: 'wall', x: s.player.x - 74, y: s.player.y - 8, health: 60 });
    s.wolves.push({ active: true, health: 44, radius: 15, x: s.player.x + 205, y: s.player.y - 64, prowl: 1 });
    s.wolves.push({ active: true, health: 68, radius: 15, x: s.player.x - 228, y: s.player.y + 88, prowl: 3 });
    s.wolves.push({ active: true, health: 68, radius: 15, x: s.player.x + 150, y: s.player.y + 150, prowl: 5 });
    s.message = 'Night falls. Wolves are hunting. Stay near firelight.'; s.messageTimer = 99;
    return { screen: SCREEN_PLAY, best: 1 };
  }
  if (name === 'built') {
    s.dayTime = 0.22;
    s.day = 2;
    s.inv.wood = 6; s.inv.stone = 4; s.inv.berries = 5;
    s.gathered = 26; s.built = 3; s.wolvesDown = 1;
    s.player.hunger = 74; s.player.health = 93;
    s.builds.push({ kind: 'campfire', x: s.player.x + 56, y: s.player.y + 40, health: 999 });
    s.builds.push({ kind: 'shelter', x: s.player.x - 86, y: s.player.y - 54, health: 999 });
    s.builds.push({ kind: 'wall', x: s.player.x + 118, y: s.player.y - 20, health: 60 });
    s.builds.push({ kind: 'wall', x: s.player.x - 20, y: s.player.y + 104, health: 60 });
    s.message = 'Dawn of day 2. You made it through the night.'; s.messageTimer = 99;
    return { screen: SCREEN_PLAY, best: 1 };
  }
  // day: the title over a morning hollow.
  s.dayTime = 0.2;
  for (let i = 0; i < 40; i += 1) world.step(1 / 60, { x: 0, y: 0 }, {});
  return { screen: SCREEN_TITLE, best: 0 };
}
