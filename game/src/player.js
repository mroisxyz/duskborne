// Hunger falls faster than health, making food a constant decision.
// Keeps the wanderer's movement, pack and survival maths in one place.
// The wanderer: movement, survival decay, four-slot pack and damage.
import { WORLD, SHELTER_HUNGER_SAVE } from './config.js';
import { inWater } from './world.js';

// Character is drawn 3x larger; hitbox stays unchanged.
export function createPlayer() {
  return {
    x: 520, y: 430, vx: 0, vy: 0, facing: 0,
    hp: 100, hunger: 86, slots: [null, null, null, null], selected: 0,
    attackCd: 0, attackArc: 0, hitFlash: 0, knockX: 0, knockY: 0,
    hasCampfire: false, spear: false, lantern: false, shelter: false, shelterTier: 0,
    drawScale: 3,
  };
}

export function itemCount(player, item) {
  let total = 0;
  for (const slot of player.slots) if (slot && slot.item === item) total += slot.count;
  return total;
}

export function addItem(player, item, count) {
  for (const slot of player.slots) {
    if (slot && slot.item === item) {
      slot.count += count;
      return;
    }
  }
  for (let i = 0; i < player.slots.length; i++) {
    if (!player.slots[i]) {
      player.slots[i] = { item, count };
      return;
    }
  }
}

export function spendItems(player, cost) {
  for (const [item, needed] of Object.entries(cost)) {
    let left = needed;
    for (const slot of player.slots) {
      if (!slot || slot.item !== item || left <= 0) continue;
      const used = Math.min(left, slot.count);
      slot.count -= used;
      left -= used;
    }
    if (left > 0) return false;
  }
  for (let i = player.slots.length - 1; i >= 0; i--) {
    if (player.slots[i] && player.slots[i].count <= 0) player.slots[i] = null;
  }
  return true;
}

export function eatSelected(player) {
  const slot = player.slots[player.selected];
  if (!slot || slot.item !== 'berries' || slot.count <= 0) return false;
  slot.count -= 1;
  if (slot.count <= 0) player.slots[player.selected] = null;
  player.hunger = Math.min(100, player.hunger + 22);
  return true;
}

export function hurtPlayer(player, amount, fromX, fromY) {
  player.hp = Math.max(0, player.hp - amount);
  player.hitFlash = 0.55;
  const dx = player.x - fromX;
  const dy = player.y - fromY;
  const d = Math.hypot(dx, dy) || 1;
  player.knockX = (dx / d) * 190;
  player.knockY = (dy / d) * 190;
}

export function updatePlayer(player, dt, input, world, game) {
  let ax = 0;
  let ay = 0;
  if (input.down.has('KeyA') || input.down.has('ArrowLeft')) ax -= 1;
  if (input.down.has('KeyD') || input.down.has('ArrowRight')) ax += 1;
  if (input.down.has('KeyW') || input.down.has('ArrowUp')) ay -= 1;
  if (input.down.has('KeyS') || input.down.has('ArrowDown')) ay += 1;
  const length = Math.hypot(ax, ay) || 1;
  const slow = inWater(world, player.x, player.y) ? 0.62 : 1;
  player.vx = (ax / length) * 188 * slow;
  player.vy = (ay / length) * 188 * slow;
  if (ax || ay) player.facing = Math.atan2(player.vy, player.vx);

  player.x += (player.vx + player.knockX) * dt;
  player.y += (player.vy + player.knockY) * dt;
  player.knockX *= Math.max(0, 1 - dt * 7);
  player.knockY *= Math.max(0, 1 - dt * 7);
  player.x = Math.max(24, Math.min(WORLD.width - 24, player.x));
  player.y = Math.max(24, Math.min(WORLD.height - 24, player.y));

  player.attackCd = Math.max(0, player.attackCd - dt);
  player.attackArc = Math.max(0, player.attackArc - dt);
  player.hitFlash = Math.max(0, player.hitFlash - dt);

  const rainCost = game.weather === 'rain' ? 0.9 : 0;
  const shelterSaving = SHELTER_HUNGER_SAVE[player.shelterTier || 0] || 0;
  player.hunger = Math.max(0, player.hunger - dt * (1.55 + rainCost - shelterSaving));
  const starvation = player.hunger <= 0 ? 2.4 : 0;
  player.hp = Math.max(0, player.hp - dt * (0.27 + starvation));
}