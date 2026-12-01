// Ember Hollow boot and loop: input every frame, the world in fixed
// 1/60 s steps, the renderer paints what is there. Screens: title, play,
// paused, game over and rescued. ?seed=N fixes the hollow. ?shot=day,
// gather, night or built stages that scene, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  createWorld, EVENT_BUILD, EVENT_DAWN, EVENT_DENIED, EVENT_EAT,
  EVENT_GATHER, EVENT_HIT, EVENT_OVER, EVENT_WIN,
} from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';
import { SoundBank } from './audio.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261130;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = new SoundBank();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(v) {
  try { window.localStorage.setItem(BEST_KEY, String(v)); } catch { /* storage off: best lasts this visit */ }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, world.isNight());
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let acc = 0;
  let last = performance.now();

  function announce(msg) { status.textContent = msg; }
  function startGame() {
    sound.unlock();
    world.reset();
    acc = 0;
    screen = SCREEN_PLAY;
    announce('Day 1. Gather wood, stone and berries before dark.');
  }
  function finish(wonGame) {
    const survived = wonGame ? 3 : world.state.day - 1;
    if (survived > best) { best = survived; saveBest(best); }
    screen = wonGame ? SCREEN_WIN : SCREEN_OVER;
    announce(wonGame ? 'Rescued. You survived three nights.' : 'Game over on day ' + world.state.day + '.');
  }

  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const queue = input.takeQueue();
    for (const item of queue) {
      if (item === 'confirm' && (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_WIN)) startGame();
      else if (item === 'pause' && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
      else if ((item === 'pause' || item === 'confirm') && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); }
    }
    if (screen === SCREEN_PLAY) {
      const actions = { gather: input.gatherHeld(), eat: false, swing: false, build: null };
      for (const item of queue) {
        if (item === 'eat') actions.eat = true;
        else if (item === 'swing') actions.swing = true;
        else if (item.startsWith('build:')) actions.build = item.slice(6);
      }
      if (input.mouseClicked()) actions.swing = true;
      while (acc >= STEP && screen === SCREEN_PLAY) {
        const ev = world.step(STEP, input.move(), actions);
        actions.eat = false; actions.swing = false; actions.build = null;
        acc -= STEP;
        if (ev & EVENT_GATHER) sound.gather();
        if (ev & EVENT_EAT) sound.eat();
        if (ev & EVENT_BUILD) sound.build();
        if (ev & EVENT_DENIED) sound.denied();
        if (ev & EVENT_HIT) sound.hit();
        if (ev & EVENT_DAWN) sound.dawn();
        if (ev & EVENT_WIN) { finish(true); break; }
        if (ev & EVENT_OVER) { finish(false); break; }
      }
      sound.update(1 / 60, world.isNight());
    } else { acc = 0; }
    renderer.draw(world.state, screen, best, world.isNight());
    window.__ember = world.state;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
  });
  announce('Ember Hollow. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
