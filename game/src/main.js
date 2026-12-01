// The loop is frame-rate independent and never consults a clock or random source.
// Runs either the live game loop or a single deterministic shot frame.
// Boot: a single rendered frame for screenshot routes, or the playable loop.
import { CANVAS, DAY_SECONDS, RECIPES, SHOTS, WORLD, NIGHTS, SHELTER_REST_HEAL } from './config.js';
import { createWorld, findSite, harvestSite, nearestBuilt } from './world.js';
import { createPlayer, addItem, itemCount, eatSelected, updatePlayer } from './player.js';
import { createCreatures, updateCreatures, resolveAttack } from './creatures.js';
import { canCraft, craftRecipe } from './crafting.js';
import { createInput } from './input.js';
import { renderWorld } from './render.js';
import { drawHUD } from './hud.js';
import { shotSetup } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d', { alpha: false });
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;

if (SHOTS.includes(shot)) {
  const frame = shotSetup(shot, seed);
  renderWorld(ctx, frame);
  drawHUD(ctx, frame);
  document.body.dataset.ready = 'ok';
} else {
  play(seed);
}

function newGame(seedValue) {
  const world = createWorld(seedValue);
  const player = createPlayer();
  const creatures = createCreatures(seedValue);
  return {
    seed: seedValue, world, player, creatures,
    time: 0.28, day: 1, elapsed: 0,
    camera: { x: player.x - CANVAS.width / 2, y: player.y - CANVAS.height / 2, zoom: 1 },
    weather: 'clear', shake: 0, toast: null, recipeIndex: 0,
    objective: 'Gather timber and ore, then raise a campfire',
    fx: { gather: null }, lastHit: null, paused: false, shot: false,
    wave: 1, night: 0, threatsRepelled: 0, threatsThisNight: 0,
    dawnCard: null, dawnTimer: 0, nightsTotal: NIGHTS,
  };
}

function objectiveFor(g) {
  const p = g.player;
  if (!p.shelter && !p.hasCampfire && itemCount(p, 'timber') >= 3 && itemCount(p, 'ore') >= 2) {
    return 'Press C to raise a campfire';
  }
  if (!p.hasCampfire) return 'Gather timber and ore before dusk';
  if (!p.shelter) return 'Cut timber and fibre — raise a shelter';
  if (g.time > 0.78 || g.time < 0.22) return 'Hold the fire through the night';
  return 'Stock berries, then chart the ruins';
}

function restAtFire(g) {
  if (!nearestBuilt(g.world, 'campfire', g.player.x, g.player.y, 110)) return false;
  const shelter = nearestBuilt(g.world, 'shelter', g.player.x, g.player.y, 150);
  const tier = shelter ? (shelter.tier || g.player.shelterTier || 0) : (g.player.shelterTier || 0);
  g.time = 0.22;
  g.day += 1;
  g.wave = g.day;
  const save = g.player.shelter ? 9 : 17;
  g.player.hunger = Math.max(0, g.player.hunger - save - (tier >= 2 ? 4 : 0));
  if (tier >= 2) g.player.hp = Math.min(100, g.player.hp + (SHELTER_REST_HEAL[tier] || 0));
  g.threatsRepelled = (g.threatsRepelled || 0) + (g.threatsThisNight || 0);
  g.dawnCard = { night: g.day - 1, shelterTier: g.player.shelterTier || 0, threats: g.threatsThisNight || 0, hunger: Math.round(g.player.hunger) };
  g.dawnTimer = 4;
  g.threatsThisNight = 0;
  g.toast = { text: 'DAWN REACHED  ·  HUNGER SPENT', t: 2.4 };
  return true;
}

function gather(g, x, y) {
  const site = findSite(g.world, x, y, 66);
  if (!site) return false;
  const taken = harvestSite(site, 1);
  addItem(g.player, taken.item, taken.count);
  g.fx.gather = { x: site.x, y: site.y, label: taken.label, count: taken.count, t: 1.2 };
  return true;
}

function handleActions(g, input) {
  for (const action of input.takeActions()) {
    if (action === 'KeyP') {
      g.paused = !g.paused;
    } else if (action === 'KeyC') {
      const recipe = RECIPES[g.recipeIndex];
      if (!craftRecipe(recipe, g.player, g.world, g) && !canCraft(g.player, recipe)) {
        g.toast = { text: 'NOT ENOUGH MATERIAL FOR ' + recipe.label, t: 1.6 };
      }
    } else if (action === 'Tab') {
      g.recipeIndex = (g.recipeIndex + 1) % RECIPES.length;
    } else if (action === 'Space') {
      if (g.player.attackCd <= 0) {
        g.player.attackArc = 0.34;
        g.player.attackCd = g.player.spear ? 0.46 : 0.62;
        resolveAttack(g.creatures, g.player, g);
      }
    } else if (action === 'KeyE') {
      if (!gather(g, g.player.x, g.player.y)) restAtFire(g);
    } else if (action === 'KeyF') {
      restAtFire(g);
    } else if (action === 'KeyQ') {
      if (!eatSelected(g.player)) g.toast = { text: 'SELECT BERRIES IN THE PACK TO EAT', t: 1.6 };
    } else if (action.startsWith('Digit')) {
      const index = Number(action.slice(5)) - 1;
      if (index >= 0 && index < 4) g.player.selected = index;
    }
  }
  for (const click of input.takeClicks()) {
    const z = g.camera.zoom || 1;
    const wx = (click.x - CANVAS.width / 2) / z + CANVAS.width / 2 + g.camera.x;
    const wy = (click.y - CANVAS.height / 2) / z + CANVAS.height / 2 + g.camera.y;
    gather(g, wx, wy);
  }
}

function step(g, input, dt) {
  handleActions(g, input);
  if (g.paused) return;
  g.elapsed += dt;
  const previous = g.time;
  g.time = (g.time + dt / DAY_SECONDS) % 1;
  if (g.time < previous) {
    g.day += 1;
    g.wave = g.day;
    g.threatsRepelled = (g.threatsRepelled || 0) + (g.threatsThisNight || 0);
    g.dawnCard = { night: g.day - 1, shelterTier: g.player.shelterTier || 0, threats: g.threatsThisNight || 0, hunger: Math.round(g.player.hunger) };
    g.dawnTimer = 4;
    g.threatsThisNight = 0;
  }
  const phase = g.elapsed % 130;
  g.weather = phase > 82 && phase < 108 ? 'rain' : 'clear';
  updatePlayer(g.player, dt, input, g.world, g);
  updateCreatures(g.creatures, g.player, g.world, dt, g);
  g.shake = Math.max(0, g.shake - dt * 22);
  if (g.toast) {
    g.toast.t -= dt;
    if (g.toast.t <= 0) g.toast = null;
  }
  if (g.fx.gather) {
    g.fx.gather.t -= dt;
    if (g.fx.gather.t <= 0) g.fx.gather = null;
  }
  if (g.dawnTimer) {
    g.dawnTimer = Math.max(0, g.dawnTimer - dt);
    if (g.dawnTimer <= 0) g.dawnCard = null;
  }
  g.objective = objectiveFor(g);
  const targetX = Math.max(0, Math.min(WORLD.width - CANVAS.width, g.player.x - CANVAS.width / 2));
  const targetY = Math.max(0, Math.min(WORLD.height - CANVAS.height, g.player.y - CANVAS.height / 2));
  const follow = Math.min(1, dt * 6);
  g.camera.x += (targetX - g.camera.x) * follow;
  g.camera.y += (targetY - g.camera.y) * follow;
}

function play(seedValue) {
  let game = newGame(seedValue);
  const input = createInput(canvas);
  let last = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (input.down.has('KeyR')) {
      game = newGame(game.seed + 1);
    } else {
      step(game, input, dt);
    }
    renderWorld(ctx, game);
    drawHUD(ctx, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
