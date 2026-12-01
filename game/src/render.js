// Drawing only: world state in, pixels out. Top-down hollow with a camera
// that follows the castaway, a day and night sky wash, firelight at night,
// health and hunger bars, a day counter, an inventory strip and build costs.

import { COSTS, DAY, PALETTE, VIEW, WORLD } from './config.js';
import { NODE_BUSH, NODE_ROCK, NODE_TREE } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

function bar(ctx, x, y, w, frac, color, label, value) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 2, y - 2, w + 4, 20);
  ctx.fillStyle = '#3a3f3a';
  ctx.fillRect(x, y, w, 16);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, w * Math.min(1, frac)), 16);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label + ' ' + Math.ceil(value), x + 5, y + 13);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function camera(state) {
    return {
      x: Math.min(WORLD.width - VIEW.width, Math.max(0, state.player.x - VIEW.width / 2)),
      y: Math.min(WORLD.height - VIEW.height, Math.max(0, state.player.y - VIEW.height / 2)),
    };
  }

  function drawNode(n, t) {
    if (!n.active) return;
    if (n.kind === NODE_TREE) {
      ctx.fillStyle = PALETTE.trunk;
      ctx.fillRect(n.x - 5, n.y + 8, 10, 18);
      ctx.fillStyle = PALETTE.tree;
      ctx.beginPath(); ctx.arc(n.x, n.y - 6, n.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.treeLight;
      ctx.beginPath(); ctx.arc(n.x - 9 + Math.sin(t + n.sway) * 1.5, n.y - 14, n.r * 0.55, 0, Math.PI * 2); ctx.fill();
    } else if (n.kind === NODE_ROCK) {
      ctx.fillStyle = PALETTE.rock;
      ctx.beginPath(); ctx.ellipse(n.x, n.y, n.r, n.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a9aeb4';
      ctx.beginPath(); ctx.ellipse(n.x - 6, n.y - 5, n.r * 0.45, n.r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = PALETTE.tree;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 0.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.berry;
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2 + n.sway;
        ctx.beginPath(); ctx.arc(n.x + Math.cos(a) * 10, n.y + Math.sin(a) * 7, 3.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (n.amount < n.maxAmount) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(n.x - 14, n.y + n.r + 4, 28, 5);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(n.x - 14, n.y + n.r + 4, 28 * (n.amount / n.maxAmount), 5);
    }
  }

  function drawBuild(b, t) {
    if (b.kind === 'campfire') {
      ctx.fillStyle = PALETTE.wood;
      ctx.fillRect(b.x - 16, b.y + 4, 32, 6);
      ctx.fillRect(b.x - 5, b.y - 2, 8, 16);
      const f = 13 + Math.sin(t * 11 + b.x) * 3.5;
      ctx.fillStyle = PALETTE.fire;
      ctx.beginPath(); ctx.moveTo(b.x - 9, b.y + 6); ctx.quadraticCurveTo(b.x, b.y - f - 8, b.x + 9, b.y + 6); ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.arc(b.x, b.y + 1, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8d9299';
      ctx.beginPath(); ctx.arc(b.x, b.y + 7, 19, 0, Math.PI * 2); ctx.stroke();
    } else if (b.kind === 'wall') {
      ctx.fillStyle = PALETTE.wood;
      for (let i = -1; i <= 1; i += 1) ctx.fillRect(b.x + i * 13 - 5, b.y - 24, 10, 48);
      ctx.fillStyle = '#7d5527';
      ctx.fillRect(b.x - 21, b.y - 6, 42, 6);
    } else {
      ctx.fillStyle = '#7d5527';
      ctx.beginPath(); ctx.moveTo(b.x - 34, b.y + 22); ctx.lineTo(b.x, b.y - 30); ctx.lineTo(b.x + 34, b.y + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d8f4e';
      ctx.beginPath(); ctx.moveTo(b.x - 26, b.y + 22); ctx.lineTo(b.x, b.y - 18); ctx.lineTo(b.x + 26, b.y + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#20180e';
      ctx.beginPath(); ctx.moveTo(b.x - 9, b.y + 22); ctx.lineTo(b.x, b.y + 2); ctx.lineTo(b.x + 9, b.y + 22); ctx.closePath(); ctx.fill();
    }
  }

  function drawWolf(w, t) {
    if (!w.active) return;
    ctx.fillStyle = '#2c2f38';
    ctx.beginPath(); ctx.ellipse(w.x, w.y, 21, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w.x + 17, w.y - 6, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffcf3f';
    ctx.beginPath(); ctx.arc(w.x + 20, w.y - 8, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2c2f38'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w.x - 19, w.y - 2); ctx.lineTo(w.x - 29, w.y - 9 + Math.sin(t * 6) * 2); ctx.stroke();
    ctx.lineWidth = 1;
    const frac = Math.max(0, w.health / 68);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(w.x - 16, w.y - 26, 32, 5);
    ctx.fillStyle = '#d84a4a'; ctx.fillRect(w.x - 16, w.y - 26, 32 * frac, 5);
  }

  function drawPlayer(p, t) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 15, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b3542e';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2b183';
    ctx.beginPath(); ctx.arc(p.x, p.y - 7, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#31456e';
    ctx.fillRect(p.x - 10, p.y + 4, 20, 10);
    if (p.swing > 0) {
      ctx.strokeStyle = '#e8e2cc'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(p.x, p.y, 34, p.facing > 0 ? -0.9 : Math.PI - 0.9, p.facing > 0 ? 0.7 : Math.PI + 0.7); ctx.stroke();
      ctx.lineWidth = 1;
    }
    if (p.gatherTimer > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(p.x - 20, p.y - 34, 40, 6);
      ctx.fillStyle = '#7ddb6a'; ctx.fillRect(p.x - 20, p.y - 34, 40 * Math.min(1, p.gatherTimer / 0.55), 6);
    }
  }

  function draw(state, screen, best, night) {
    const t = state.elapsed;
    const cam = camera(state);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#24351f';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    ctx.fillStyle = PALETTE.grassDay;
    ctx.fillRect(cam.x, cam.y, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.grassDark;
    for (let gx = Math.floor(cam.x / 160) * 160; gx < cam.x + VIEW.width; gx += 160) {
      for (let gy = Math.floor(cam.y / 160) * 160; gy < cam.y + VIEW.height; gy += 160) {
        if (((gx / 160) + (gy / 160)) % 2 === 0) ctx.fillRect(gx, gy, 160, 160);
      }
    }
    ctx.fillStyle = '#3e7ea6';
    ctx.beginPath(); ctx.ellipse(250, 1180, 210, 120, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.dirt;
    ctx.fillRect(WORLD.width / 2 - 130, WORLD.height / 2 - 110, 260, 220);
    for (const n of state.nodes) drawNode(n, t);
    for (const b of state.builds) drawBuild(b, t);
    for (const w of state.wolves) drawWolf(w, t);
    drawPlayer(state.player, t);
    ctx.restore();

    // Day and night wash, then firelight holes at night.
    const dusk = state.dayTime > 0.44 && state.dayTime < DAY.nightStarts ? (state.dayTime - 0.44) / 0.12 : night ? 1 : 0;
    if (dusk > 0) {
      ctx.fillStyle = 'rgba(10,14,44,' + (0.52 * dusk).toFixed(3) + ')';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      if (night) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        for (const b of state.builds) {
          if (b.kind !== 'campfire') continue;
          const sx = b.x - cam.x; const sy = b.y - cam.y;
          const g = ctx.createRadialGradient(sx, sy, 8, sx, sy, 150);
          g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(sx, sy, 150, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    // HUD: needs, day and clock, inventory, build costs, message.
    bar(ctx, 18, 16, 210, state.player.health / 100, PALETTE.health, 'HEALTH', state.player.health);
    bar(ctx, 18, 44, 210, state.player.hunger / 100, PALETTE.hunger, 'HUNGER', state.player.hunger);
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(VIEW.width - 252, 12, 234, 42);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'center';
    const clock = night ? 'NIGHT' : state.dayTime < 0.3 ? 'MORNING' : state.dayTime < 0.44 ? 'MIDDAY' : 'DUSK';
    ctx.fillText('DAY ' + state.day + ' of ' + DAY.daysToWin + '  -  ' + clock, VIEW.width - 135, 40);
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(18, VIEW.height - 96, 560, 80);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('INVENTORY   Wood ' + state.inv.wood + '    Stone ' + state.inv.stone + '    Berries ' + state.inv.berries + '  (Q eats)', 32, VIEW.height - 68);
    ctx.font = '14px system-ui, sans-serif'; ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Gathered ' + state.gathered + '   Built ' + state.built + '   Wolves down ' + state.wolvesDown, 32, VIEW.height - 44);
    ctx.fillText('BUILD  1 Campfire ' + COSTS.campfire.wood + 'w/' + COSTS.campfire.stone + 's    2 Wall ' + COSTS.wall.wood + 'w    3 Shelter ' + COSTS.shelter.wood + 'w/' + COSTS.shelter.stone + 's', 32, VIEW.height - 24);
    if (state.nearest) {
      ctx.fillStyle = PALETTE.panel; ctx.fillRect(VIEW.width / 2 - 190, 14, 380, 30);
      ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
      const what = state.nearest.kind === 'tree' ? 'Tree' : state.nearest.kind === 'rock' ? 'Rock' : 'Berry bush';
      ctx.fillText('Hold E to gather from the ' + what.toLowerCase(), VIEW.width / 2, 35);
    }
    if (state.messageTimer > 0 && state.message) {
      ctx.fillStyle = PALETTE.panel; ctx.fillRect(VIEW.width / 2 - 330, VIEW.height - 140, 660, 32);
      ctx.fillStyle = PALETTE.text; ctx.font = '16px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(state.message, VIEW.width / 2, VIEW.height - 119);
    }

    if (screen === SCREEN_TITLE) panel('EMBER HOLLOW', [
      'Washed up alone. Three nights stand between you and rescue.',
      'Gather wood, stone and berries by day. Build before dark.',
      'A campfire holds the wolves off. An axe answers the rest.',
      'Move WASD or arrows. Hold E to gather. Q eats berries.',
      'Space or J swings. 1, 2, 3 build fire, wall and shelter.',
      'Best so far: ' + best + ' day(s) survived.',
    ], 'Press Enter or click to start');
    else if (screen === SCREEN_PAUSED) panel('PAUSED', ['The hollow waits. Hunger does not.'], 'Press P to keep going');
    else if (screen === SCREEN_OVER) panel('THE HOLLOW GOES DARK', [
      'You survived ' + (state.day - 1) + ' full night(s) and fell on day ' + state.day + '.',
      'Gathered ' + state.gathered + '. Built ' + state.built + '. Wolves down ' + state.wolvesDown + '.',
      'Best so far: ' + best + ' day(s) survived.',
    ], 'Press Enter or click to try again');
    else if (screen === SCREEN_WIN) panel('RESCUED AT DAWN', [
      'You survived all ' + DAY.daysToWin + ' nights in Ember Hollow.',
      'Gathered ' + state.gathered + '. Built ' + state.built + '. Wolves down ' + state.wolvesDown + '.',
      'A boat on the pond saw your campfire smoke.',
    ], 'Press Enter or click to play again');
  }

  function panel(title, lines, prompt) {
    const w = 700; const h = 150 + lines.length * 32 + 60;
    const x = (VIEW.width - w) / 2; const y = (VIEW.height - h) / 2;
    ctx.fillStyle = 'rgba(10,12,10,0.82)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#ffd23f'; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 46px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(title, VIEW.width / 2, y + 66);
    ctx.fillStyle = PALETTE.text; ctx.font = '18px system-ui, sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, y + 118 + i * 32));
    ctx.fillStyle = '#7ddb6a'; ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText(prompt, VIEW.width / 2, y + h - 26);
  }

  return { draw };
}
