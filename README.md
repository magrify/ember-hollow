# Ember Hollow

Ember Hollow is an original survival game in plain JavaScript and canvas. You are a castaway alone in a hollow with a pond, pine trees, berry bushes and loose rock. Rescue is three nights away. By day you gather. By night the wolves hunt.

Health and hunger sit at the top left and tick down as you work. Hunger empties first, then health follows. Berries hold hunger off. A lit campfire warms you back up and its light is the one thing the wolves will not cross. The clock at the top right runs morning, midday, dusk and night across a 96 second day.

## Quickstart

One command serves the game locally:

    node serve.ts

Then open http://localhost:8080 in a desktop browser. The game is plain static files under game/ and needs no build step, no install and no network access. Any static file server pointed at game/ works just as well.

## How to play

- Move with WASD or the arrow keys. The camera follows you around a hollow bigger than the screen.
- Walk up to a tree, a rock or a berry bush and hold E to gather wood, stone or berries. Each plant and rock gives three items, then rests until a later dawn.
- Press Q or F to eat a berry and restore hunger.
- Press Space, J or click to swing your axe. Two solid hits drop a wolf, and a dropped wolf leaves a berry pouch.
- Build with the number keys when you can pay the cost shown at the bottom of the screen. 1 builds a campfire for 5 wood and 3 stone. 2 builds a palisade wall for 4 wood, and wolves chew walls instead of you. 3 builds a lean-to shelter for 8 wood and 4 stone, which restores health when it goes up.
- Survive to the dawn of day 4 and a boat on the pond spots your campfire smoke. Run out of health and the hollow goes dark. Your best run, in full nights survived, is kept in the browser.

Sound is synthesized with WebAudio, soft birdsong by day and a low drone at night, with short blips for gathering, eating, building and hits. There are no audio files.

## Layout

- game/index.html is the page the browser opens
- game/src/config.js holds the world size, day length, needs, build costs and colours
- game/src/world.js holds the rules: gathering, hunger, building, wolves and the day and night cycle
- game/src/render.js draws the hollow, the day and night wash, firelight, the needs bars, the inventory and the build costs
- game/src/input.js reads the keyboard and mouse, game/src/audio.js synthesizes the sound
- game/src/shots.js stages the screenshot scenes, game/src/random.js is the seeded random the hollow grows from
- main.ts hands the entry in, serve.ts serves game/ locally, shots.json names the screenshot scenes
