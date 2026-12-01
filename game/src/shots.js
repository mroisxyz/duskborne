// Each route changes only state, never the rendering path.
// Freezes deterministic game states for the four review frames.
// Deterministic screenshot states: four real game renders, one frame each.
import { createWorld } from './world.js';
import { createPlayer, addItem } from './player.js';
import { createCreatures } from './creatures.js';

function baseState(seed) {
  const world = createWorld(seed);
  const player = createPlayer();
  const creatures = createCreatures(seed);
  return {
    seed, world, player, creatures,
    time: 0.42, day: 1, elapsed: 11.4, wave: 1, night: 0,
    camera: { x: 0, y: 100, zoom: 1 },
    weather: 'clear', shake: 0, toast: null, recipeIndex: 0,
    objective: 'Gather timber and ore, then raise a campfire',
    fx: { gather: null }, lastHit: null, paused: false, shot: true,
    crackRing: false, threatsRepelled: 0, threatsThisNight: 0,
    dawnCard: null, dawnTimer: 0,
  };
}

function put(creature, x, y, facing, scale = 1) {
  creature.x = x;
  creature.y = y;
  creature.facing = facing;
  creature.scale = scale;
  creature.respawn = 0;
  creature.glowingEyes = false;
}

function toward(creature, player, amount = 150) {
  const dx = creature.x - player.x;
  const dy = creature.y - player.y;
  const d = Math.hypot(dx, dy) || 1;
  const nd = Math.max(0, d - amount);
  creature.x = player.x + (dx / d) * nd;
  creature.y = player.y + (dy / d) * nd;
  creature.scale = 1.2;
}

function fireAt(g, x, y) {
  g.world.built.push({ type: 'campfire', x, y });
  g.player.hasCampfire = true;
}

function shelterAt(g, x, y, tier = 1) {
  g.world.built.push({ type: 'shelter', x, y, tier });
  g.player.shelter = true;
  g.player.shelterTier = Math.max(g.player.shelterTier || 0, tier);
}

export function shotSetup(name, seed = 1) {
  const g = baseState(seed);
  const hound = g.creatures[0];
  const houndTwo = g.creatures[1];
  const wasp = g.creatures[2];
  const waspTwo = g.creatures[3];
  put(houndTwo, 1660, 820, Math.PI);
  put(waspTwo, 1440, 640, 0);

  if (name === 'cover') {
    g.player.x = 520;
    g.player.y = 430;
    g.player.hp = 92;
    g.player.hunger = 74;
    g.player.lantern = true;
    addItem(g.player, 'timber', 4);
    addItem(g.player, 'ore', 2);
    addItem(g.player, 'fibre', 1);
    addItem(g.player, 'berries', 3);
    g.world.sites[0].amount = 3;
    fireAt(g, 642, 438);
    shelterAt(g, 560, 372, 3);
    put(hound, 1218, 416, Math.PI, 1.05);
    put(wasp, 1010, 470, -0.4);
    toward(hound, g.player, 150);
    toward(wasp, g.player, 150);
    g.objective = 'Hold the fire - Gloomhound at the edge';
    g.time = 0.42;
  } else if (name === 'gather') {
    g.player.x = 560;
    g.player.y = 340;
    g.player.hp = 88;
    g.player.hunger = 66;
    g.player.facing = 0;
    g.player.selected = 0;
    addItem(g.player, 'timber', 6);
    addItem(g.player, 'ore', 3);
    addItem(g.player, 'fibre', 2);
    addItem(g.player, 'berries', 2);
    g.world.sites[0].amount = 2;
    fireAt(g, 520, 448);
    shelterAt(g, 700, 360, 1);
    put(hound, 1680, 760, Math.PI);
    put(wasp, 1030, 486, 0.2);
    toward(wasp, g.player, 150);
    toward(hound, g.player, 150);
    g.world.decor.push({ x: 560, y: 340, kind: 'glowmoss', size: 14, turn: 0 });
    g.fx.gather = { x: 690, y: 348, label: 'TIMBER', count: 1, t: 0.85 };
    g.toast = { text: 'CAMPFIRE RAISED  -  LIGHT HOLDS THE DARK BACK', t: 2.2 };
    g.camera = { x: 88, y: 62, zoom: 1.35 };
    g.objective = 'Campfire raised - gather fibre for a shelter';
    g.time = 0.5;
    g.recipeIndex = 3;
  } else if (name === 'night') {
    g.player.x = 610;
    g.player.y = 440;
    g.player.hp = 79;
    g.player.hunger = 51;
    g.player.lantern = true;
    addItem(g.player, 'timber', 2);
    addItem(g.player, 'ore', 1);
    addItem(g.player, 'fibre', 2);
    addItem(g.player, 'berries', 1);
    fireAt(g, 690, 442);
    shelterAt(g, 620, 360, 2);
    put(hound, 920, 410, Math.PI, 1.2);
    hound.glowingEyes = true;
    put(wasp, 1016, 472, -0.6);
    wasp.glowingEyes = true;
    toward(wasp, g.player, 150);
    g.objective = 'Hold the fire - Gloomhound at the edge';
    g.time = 0.855;
    g.elapsed = 24.6;
    g.weather = 'rain';
    g.wave = 2;
    g.day = 2;
  } else if (name === 'dawn') {
    g.player.x = 600;
    g.player.y = 430;
    g.player.hp = 46;
    g.player.hunger = 38;
    g.player.hitFlash = 0.95;
    g.player.attackArc = 0.28;
    g.player.attackCd = 0.4;
    g.player.facing = 0.25;
    g.player.shelter = true;
    g.player.shelterTier = 3;
    addItem(g.player, 'timber', 2);
    addItem(g.player, 'ore', 1);
    addItem(g.player, 'fibre', 1);
    fireAt(g, 690, 430);
    shelterAt(g, 620, 360, 3);
    put(hound, 654, 462, Math.PI, 1.2);
    put(wasp, 980, 500, -0.5);
    toward(hound, g.player, 150);
    toward(wasp, g.player, 150);
    g.weather = 'rain';
    g.shake = 7;
    g.toast = { text: 'GLOOMHOUND STRIKE  -12 HEALTH', t: 1.9, red: true };
    g.lastHit = 'hound';
    g.camera = { x: 70, y: 130, zoom: 1.18 };
    g.objective = 'Strike the Gloomhound - keep fire alive';
    g.time = 0.23;
    g.elapsed = 37.2;
    g.crackRing = true;
    g.day = 3;
    g.wave = 3;
    g.dawnCard = { night: 2, shelterTier: 3, threats: 3, hunger: 38 };
    g.dawnTimer = 10;
  }
  return g;
}