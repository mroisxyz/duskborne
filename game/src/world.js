// Landmarks are fixed so every camera route reads as the same place.
// Builds a repeatable chart and answers queries about sites and light.
// The seeded chart: terrain, harvestable sites, landmarks and light sources.
import { WORLD } from './config.js';
import { makeRandom, hash2 } from './random.js';

const SITES = Object.freeze({
  tree: { item: 'timber', radius: 23, label: 'TIMBER' },
  rock: { item: 'ore', radius: 20, label: 'ORE' },
  bush: { item: 'berries', radius: 17, label: 'BERRIES' },
  reeds: { item: 'fibre', radius: 15, label: 'FIBRE' },
});

export function createWorld(seed = 1) {
  const random = makeRandom(seed);
  const sites = [];
  const decor = [];
  const pond = { x: 1060, y: 540, r: 148 };
  const beacon = { x: 196, y: 690, r: 36 };
  let nextId = 0;

  function add(type, x, y, amount) {
    const meta = SITES[type];
    sites.push({
      id: nextId++, type, x, y, amount, max: amount,
      r: meta.radius, item: meta.item, label: meta.label,
      phase: random() * Math.PI * 2,
    });
  }

  // Anchors keep every screenshot route on the same recognisable part of the chart.
  add('tree', 600, 300, 4);
  add('tree', 690, 348, 3);
  add('tree', 300, 252, 4);
  add('rock', 470, 560, 3);
  add('bush', 770, 580, 4);
  add('reeds', 880, 700, 4);
  add('tree', 1170, 250, 3);
  add('tree', 1500, 420, 4);
  add('rock', 1360, 880, 3);
  add('bush', 340, 960, 4);

  for (let i = 0; i < 130; i++) {
    const x = 60 + random() * (WORLD.width - 120);
    const y = 60 + random() * (WORLD.height - 120);
    if (Math.hypot(x - pond.x, y - pond.y) < pond.r + 36) continue;
    if (Math.hypot(x - beacon.x, y - beacon.y) < 90) continue;
    if (x > 480 && x < 830 && y > 280 && y < 500) continue;
    const roll = random();
    const type = roll < 0.42 ? 'tree' : roll < 0.65 ? 'rock' : roll < 0.84 ? 'bush' : 'reeds';
    add(type, x, y, type === 'rock' ? 2 : 3);
  }

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.13;
    add('reeds', pond.x + Math.cos(a) * (pond.r + 26), pond.y + Math.sin(a) * (pond.r + 26), 2);
  }

  for (let i = 0; i < 420; i++) {
    const x = hash2(i, 1, seed) * WORLD.width;
    const y = hash2(i, 2, seed) * WORLD.height;
    const roll = hash2(i, 3, seed);
    decor.push({
      x, y,
      kind: roll < 0.52 ? 'grass' : roll < 0.78 ? 'pebble' : 'dash',
      size: 4 + hash2(i, 4, seed) * 7,
      turn: hash2(i, 5, seed) * Math.PI * 2,
    });
  }

  return { seed, sites, decor, pond, beacon, built: [] };
}

export function findSite(world, x, y, reach = 64) {
  let best = null;
  let bestDist = reach;
  for (const site of world.sites) {
    const d = Math.hypot(site.x - x, site.y - y);
    if (site.amount > 0 && d < bestDist) {
      best = site;
      bestDist = d;
    }
  }
  return best;
}

export function harvestSite(site, amount = 1) {
  const taken = Math.min(amount, site.amount);
  site.amount -= taken;
  return { item: site.item, count: taken, label: site.label, x: site.x, y: site.y };
}

export function nearestBuilt(world, type, x, y, reach = 100) {
  let best = null;
  let bestDist = reach;
  for (const item of world.built) {
    if (item.type !== type) continue;
    const d = Math.hypot(item.x - x, item.y - y);
    if (d < bestDist) {
      best = item;
      bestDist = d;
    }
  }
  return best;
}

export function inWater(world, x, y) {
  const dx = (x - world.pond.x) / world.pond.r;
  const dy = (y - world.pond.y) / (world.pond.r * 0.78);
  return dx * dx + dy * dy < 1;
}

export function lightSources(world, player) {
  const lights = [];
  for (const item of world.built) {
    if (item.type === 'campfire') lights.push({ x: item.x, y: item.y, r: 235, power: 1 });
    if (item.type === 'lantern') lights.push({ x: item.x, y: item.y, r: 150, power: 0.7 });
    if (item.type === 'shelter') lights.push({ x: item.x, y: item.y - 10, r: 110 + (item.tier || 1) * 28, power: 0.45 + (item.tier || 1) * 0.12 });
  }
  if (player.lantern) lights.push({ x: player.x, y: player.y, r: 175, power: 0.75 });
  return lights;
}
