// Keyboard and mouse input. Held keys give movement and the gather hold.
// One-shot presses (eat, swing, build picks, confirm, pause) are queued so
// a press between frames is never lost and never counted twice.

export function createInput(target) {
  const held = new Set();
  let queue = [];
  let mouse = { x: 0, y: 0, clicked: false };

  const MOVE = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyE']);
  window.addEventListener('keydown', (e) => {
    if (MOVE.has(e.code)) { held.add(e.code); e.preventDefault(); return; }
    if (e.repeat) return;
    if (e.code === 'Enter' || e.code === 'Space') { queue.push('confirm'); if (e.code === 'Space') queue.push('swing'); e.preventDefault(); }
    else if (e.code === 'KeyQ' || e.code === 'KeyF') queue.push('eat');
    else if (e.code === 'KeyJ') queue.push('swing');
    else if (e.code === 'Digit1') queue.push('build:campfire');
    else if (e.code === 'Digit2') queue.push('build:wall');
    else if (e.code === 'Digit3') queue.push('build:shelter');
    else if (e.code === 'KeyP' || e.code === 'Escape') queue.push('pause');
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());
  target.addEventListener('pointermove', (e) => {
    const r = target.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / (r.width || 1);
    mouse.y = (e.clientY - r.top) / (r.height || 1);
  });
  target.addEventListener('pointerdown', () => { mouse.clicked = true; queue.push('confirm'); queue.push('swing'); });

  return {
    move() {
      let x = 0; let y = 0;
      if (held.has('ArrowLeft') || held.has('KeyA')) x -= 1;
      if (held.has('ArrowRight') || held.has('KeyD')) x += 1;
      if (held.has('ArrowUp') || held.has('KeyW')) y -= 1;
      if (held.has('ArrowDown') || held.has('KeyS')) y += 1;
      if (x !== 0 && y !== 0) { x *= 0.7071; y *= 0.7071; }
      return { x, y };
    },
    gatherHeld() { return held.has('KeyE'); },
    mouseClicked() { const c = mouse.clicked; mouse.clicked = false; return c; },
    takeQueue() { const q = queue; queue = []; return q; },
  };
}
