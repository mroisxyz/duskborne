// Firelight repels both kinds, so building is also a defensive choice.
// Gives each threat its own silhouette, pursuit rule and attack timing.
// Two distinct threats: night-hunting Gloomhounds and pond-hovering Mire Wasps.
import { WORLD } from './config.js';
import { makeRandom } from './random.js';
import { lightSources } from './world.js';
import { hurtPlayer } from './player.js';

export function createCreatures(seed = 1) {
  const random = makeRandom(seed + 77);
  return [
    { id: 'hound-north', kind: 'hound', x: 1240, y: 420, home: { x: 1240, y: 420 }, facing: Math.PI, phase: random() * 7, hp: 2, cool: 0, scale: 1, respawn: 0 },
    { id: 'hound-east', kind: 'hound', x: 1640, y: 820, home: { x: 1640, y: 820 }, facing: Math.PI, phase: random() * 7, hp: 2, cool: 0, scale: 1, respawn: 0 },
    { id: 'wasp-pond', kind: 'wasp', x: 1000, y: 470, home: { x: 1060, y: 540 }, facing: 0, phase: random() * 7, hp: 1, cool: 0, scale: 1, respawn: 0 },
    { id: 'wasp-marsh', kind: 'wasp', x: 1420, y: 640, home: { x: 1420, y: 640 }, facing: 0, phase: random() * 7, hp: 1, cool: 0, scale: 1, respawn: 0 },
  ];
}

function nightAmount(time) {
  if (time >= 0.22 && time <= 0.78) {
    return 1 - Math.min(1, Math.min(time - 0.22, 0.78 - time) / 0.08);
  }
  return 1;
}

export function updateCreatures(creatures, player, world, dt, game) {
  const night = nightAmount(game.time);
  const wave = (game && game.wave) || 1;
  const lights = lightSources(world, player);
  for (const creature of creatures) {
    creature.cool = Math.max(0, creature.cool - dt);
    if (creature.respawn > 0) {
      creature.respawn -= dt;
      if (creature.respawn <= 0) {
        creature.x = creature.home.x;
        creature.y = creature.home.y;
        creature.hp = creature.kind === 'hound' ? 2 : 1;
      }
      continue;
    }

    let dx = 0;
    let dy = 0;
    if (creature.kind === 'hound') {
      if (night > 0.1) {
        dx = player.x - creature.x;
        dy = player.y - creature.y;
        const d = Math.hypot(dx, dy) || 1;
        const speed = 74 + night * 46 + (wave - 1) * 12;
        dx = (dx / d) * speed;
        dy = (dy / d) * speed;
      } else {
        const orbit = game.elapsed * 0.35 + creature.phase;
        dx = Math.cos(orbit) * 30 - (creature.x - creature.home.x) * 0.6;
        dy = Math.sin(orbit) * 30 - (creature.y - creature.home.y) * 0.6;
      }
    } else {
      const orbit = game.elapsed * 0.7 + creature.phase;
      const tx = creature.home.x + Math.cos(orbit) * 96;
      const ty = creature.home.y + Math.sin(orbit) * 72;
      dx = (tx - creature.x) * 2.4;
      dy = (ty - creature.y) * 2.4;
      if (night < 0.4 && Math.hypot(player.x - creature.x, player.y - creature.y) < 230) {
        dx += (player.x - creature.x) * 0.7;
        dy += (player.y - creature.y) * 0.7;
      }
    }

    for (const light of lights) {
      const lx = creature.x - light.x;
      const ly = creature.y - light.y;
      const d = Math.hypot(lx, ly) || 1;
      if (d < light.r) {
        const push = (1 - d / light.r) * (creature.kind === 'hound' ? 340 : 190) * light.power;
        dx += (lx / d) * push;
        dy += (ly / d) * push;
      }
    }

    creature.x = Math.max(16, Math.min(WORLD.width - 16, creature.x + dx * dt));
    creature.y = Math.max(16, Math.min(WORLD.height - 16, creature.y + dy * dt));
    if (Math.hypot(dx, dy) > 12) creature.facing = Math.atan2(dy, dx);

    const distance = Math.hypot(player.x - creature.x, player.y - creature.y);
    if (distance < 36 && creature.cool <= 0 && creature.respawn <= 0) {
      const damage = creature.kind === 'hound' ? 12 : 7;
      hurtPlayer(player, damage, creature.x, creature.y);
      game.shake = Math.max(game.shake, creature.kind === 'hound' ? 8 : 4);
      game.lastHit = creature.kind;
      creature.cool = creature.kind === 'hound' ? 1.5 : 1.1;
      game.toast = { text: (creature.kind === 'hound' ? 'GLOOMHOUND' : 'WIRE WASP') + ' STRIKE  -' + damage + ' HEALTH', t: 2.1 };
    }
  }
}

export function resolveAttack(creatures, player, game) {
  const reach = player.spear ? 104 : 76;
  const damage = player.spear ? 2 : 1;
  for (const creature of creatures) {
    if (creature.respawn > 0) continue;
    const dx = creature.x - player.x;
    const dy = creature.y - player.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > reach) continue;
    if ((dx / d) * Math.cos(player.facing) + (dy / d) * Math.sin(player.facing) < 0.05) continue;
    creature.hp -= damage;
    creature.x += (dx / d) * 42;
    creature.y += (dy / d) * 42;
    if (creature.hp <= 0) {
      creature.respawn = 14;
      game.toast = { text: (creature.kind === 'hound' ? 'GLOOMHOUND' : 'WIRE WASP') + ' DRIVEN OFF', t: 1.8 };
      game.threatsThisNight = (game.threatsThisNight || 0) + 1;
    }
  }
}
