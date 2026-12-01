// Night, rain and firelight are layered over the same daylight drawing.
// Paints the map, actors, weather and light with one shared palette.
// The painter: charted ground, landmarks, actors, weather and day/night light.
import { CANVAS, WORLD, PAL } from './config.js';
import { hash2 } from './random.js';
import { lightSources } from './world.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function nightAmount(time) {
  if (time >= 0.22 && time <= 0.78) {
    return 1 - clamp01(Math.min(time - 0.22, 0.78 - time) / 0.08);
  }
  return 1;
}

export function drawItemIcon(ctx, type, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (type === 'timber') {
    ctx.strokeStyle = PAL.woodDark;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-11, 7);
    ctx.lineTo(10, -7);
    ctx.moveTo(-9, -6);
    ctx.lineTo(11, 8);
    ctx.stroke();
    ctx.strokeStyle = PAL.wood;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 5);
    ctx.lineTo(9, -9);
    ctx.moveTo(-8, -8);
    ctx.lineTo(10, 6);
    ctx.stroke();
  } else if (type === 'ore') {
    ctx.fillStyle = PAL.rock;
    ctx.beginPath();
    ctx.moveTo(-12, 5);
    ctx.lineTo(-7, -9);
    ctx.lineTo(5, -11);
    ctx.lineTo(13, 1);
    ctx.lineTo(7, 10);
    ctx.lineTo(-8, 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PAL.rockDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PAL.ore;
    ctx.beginPath();
    ctx.arc(1, -2, 3.4, 0, TAU);
    ctx.arc(7, 4, 2, 0, TAU);
    ctx.fill();
  } else if (type === 'fibre') {
    ctx.strokeStyle = PAL.fibre;
    ctx.lineWidth = 2.6;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 5 - 2, 12);
      ctx.quadraticCurveTo(i * 7 + 3, 0, i * 4 - 1, -12);
      ctx.stroke();
    }
    ctx.strokeStyle = PAL.woodDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, 3);
    ctx.lineTo(9, 3);
    ctx.stroke();
  } else if (type === 'berries') {
    ctx.fillStyle = PAL.leaf;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i / 3) * TAU);
      ctx.beginPath();
      ctx.ellipse(0, -9, 5, 2.6, 0.4, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = PAL.berry;
    ctx.beginPath();
    ctx.arc(-5, 1, 5.2, 0, TAU);
    ctx.arc(5, 2, 5.2, 0, TAU);
    ctx.arc(0, -4, 5.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(-6, -1, 1.4, 0, TAU);
    ctx.arc(4, 0, 1.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawGround(ctx, g) {
  ctx.fillStyle = PAL.grass;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  for (let i = 0; i < 64; i++) {
    const x = hash2(i, 11, g.seed) * WORLD.width;
    const y = hash2(i, 12, g.seed) * WORLD.height;
    const r = 60 + hash2(i, 13, g.seed) * 150;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(70,105,78,0.20)' : 'rgba(24,48,42,0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.62, hash2(i, 14, g.seed) * TAU, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = PAL.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= WORLD.width; x += 80) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD.height);
  }
  for (let y = 0; y <= WORLD.height; y += 80) {
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD.width, y);
  }
  ctx.stroke();

  for (const d of g.world.decor) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.turn);
    if (d.kind === 'grass') {
      ctx.strokeStyle = 'rgba(150,190,140,0.26)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-d.size * 0.35, -d.size);
      ctx.moveTo(0, 0);
      ctx.lineTo(d.size * 0.2, -d.size * 0.8);
      ctx.moveTo(0, 0);
      ctx.lineTo(d.size * 0.5, -d.size * 0.5);
      ctx.stroke();
    } else if (d.kind === 'pebble') {
      ctx.fillStyle = 'rgba(178,181,160,0.24)';
      ctx.beginPath();
      ctx.ellipse(0, 0, d.size * 0.45, d.size * 0.26, 0, 0, TAU);
      ctx.fill();
    } else if (d.kind === 'glowmoss') {
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 60);
      glow.addColorStop(0, 'rgba(120,220,150,0.55)');
      glow.addColorStop(1, 'rgba(120,220,150,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 60, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(90,180,120,0.7)';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 14, Math.sin(a) * 10, 5, 3, a, 0, TAU);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = 'rgba(232,223,198,0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-d.size * 0.6, 0);
      ctx.lineTo(d.size * 0.6, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPond(ctx, g) {
  const pond = g.world.pond;
  ctx.save();
  ctx.translate(pond.x, pond.y);
  const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, pond.r);
  grad.addColorStop(0, PAL.water);
  grad.addColorStop(1, PAL.waterDeep);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, pond.r, pond.r * 0.78, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,224,213,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, pond.r - 6, pond.r * 0.78 - 5, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawBeacon(ctx, g) {
  const b = g.world.beacon;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.fillStyle = 'rgba(232,223,198,0.18)';
  ctx.beginPath();
  ctx.arc(0, 0, b.r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,223,198,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, b.r, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawTree(ctx, site) {
  ctx.save();
  ctx.translate(site.x, site.y);
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(4, 10, 16, 8, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(-3, -4, 6, 16);
  ctx.fillStyle = PAL.leaf;
  ctx.beginPath();
  ctx.arc(-9, -10, 12, 0, TAU);
  ctx.arc(9, -12, 12, 0, TAU);
  ctx.arc(0, -22, 14, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PAL.leaf2;
  ctx.beginPath();
  ctx.arc(-5, -16, 6, 0, TAU);
  ctx.arc(6, -18, 5, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawRock(ctx, site) {
  ctx.save();
  ctx.translate(site.x, site.y);
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(3, 9, 15, 7, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PAL.rock;
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.lineTo(-9, -8);
  ctx.lineTo(2, -12);
  ctx.lineTo(14, -2);
  ctx.lineTo(10, 9);
  ctx.lineTo(-6, 11);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.rockDark;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PAL.ore;
  ctx.beginPath();
  ctx.arc(-2, -3, 2.5, 0, TAU);
  ctx.arc(6, 2, 1.8, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawBush(ctx, site) {
  ctx.save();
  ctx.translate(site.x, site.y);
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(3, 8, 14, 6, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PAL.leaf;
  ctx.beginPath();
  ctx.arc(-8, -4, 9, 0, TAU);
  ctx.arc(8, -5, 9, 0, TAU);
  ctx.arc(0, -12, 10, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PAL.berry;
  ctx.beginPath();
  ctx.arc(-5, -6, 3, 0, TAU);
  ctx.arc(4, -8, 3, 0, TAU);
  ctx.arc(0, -13, 3, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawReeds(ctx, site) {
  ctx.save();
  ctx.translate(site.x, site.y);
  ctx.strokeStyle = PAL.fibre;
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 5, 8);
    ctx.quadraticCurveTo(i * 6 + 3, -4, i * 4, -16 - (i % 2) * 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSites(ctx, g) {
  for (const site of g.world.sites) {
    if (site.amount <= 0) continue;
    if (site.type === 'tree') drawTree(ctx, site);
    else if (site.type === 'rock') drawRock(ctx, site);
    else if (site.type === 'bush') drawBush(ctx, site);
    else if (site.type === 'reeds') drawReeds(ctx, site);
  }
}

function drawCampfire(ctx, item, elapsed) {
  ctx.save();
  ctx.translate(item.x, item.y);
  const flick = Math.sin(elapsed * 9 + item.x * 0.01) * 2.4;
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(2, 10, 18, 8, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(-12, 4, 24, 6);
  ctx.fillRect(-8, 9, 16, 4);
  ctx.fillStyle = PAL.fire;
  ctx.beginPath();
  ctx.moveTo(-7, 5);
  ctx.quadraticCurveTo(-4 + flick, -12, -1, 5);
  ctx.quadraticCurveTo(0, -24 + flick * 1.4, 4, 5);
  ctx.quadraticCurveTo(8 + flick, -16, 9, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.fireCore;
  ctx.beginPath();
  ctx.moveTo(-3, 5);
  ctx.quadraticCurveTo(0, -14 + flick, 3, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShelter(ctx, item) {
  const tier = item.tier || 1;
  const w = 150;
  const h = 120;
  ctx.save();
  ctx.translate(item.x, item.y);
  // ground shadow
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(0, h / 2 + 12, w / 2 + 6, 18, 0, 0, TAU);
  ctx.fill();
  // walls
  ctx.fillStyle = '#c9b08a';
  ctx.fillRect(-w / 2, -h / 2 + 24, w, h - 24);
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(-w / 2, -h / 2 + 24, w, h - 24);
  // slanted roof
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(-w / 2 - 10, -h / 2 + 26);
  ctx.lineTo(0, -h / 2 - 26);
  ctx.lineTo(w / 2 + 10, -h / 2 + 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 4;
  ctx.stroke();
  // door
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(-18, h / 2 - 44, 36, 44);
  ctx.fillStyle = PAL.ore;
  ctx.beginPath();
  ctx.arc(10, h / 2 - 22, 3, 0, TAU);
  ctx.fill();
  // window with warm light
  ctx.fillStyle = 'rgba(255, 200, 120, 0.92)';
  ctx.fillRect(26, -8, 34, 30);
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(26, -8, 34, 30);
  ctx.beginPath();
  ctx.moveTo(43, -8);
  ctx.lineTo(43, 22);
  ctx.moveTo(26, 7);
  ctx.lineTo(60, 7);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 180, 90, 0.22)';
  ctx.fillRect(22, -12, 42, 38);
  // smoke if tier 2-3
  if (tier >= 2) {
    ctx.strokeStyle = 'rgba(200, 205, 220, 0.55)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-12 - i * 6, -h / 2 - 28);
      ctx.quadraticCurveTo(-18 - i * 6, -h / 2 - 46 - i * 6, -10 - i * 6, -h / 2 - 66 - i * 8);
      ctx.stroke();
    }
  }
  // nameplate
  ctx.fillStyle = PAL.parch;
  rr(ctx, -48, h / 2 + 16, 96, 20, 4);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const roman = ['', 'I', 'II', 'III'][tier] || String(tier);
  ctx.fillText('SHELTER ' + roman, 0, h / 2 + 26);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function drawBuilt(ctx, g) {
  for (const item of g.world.built) {
    if (item.type === 'campfire') drawCampfire(ctx, item, g.elapsed);
    else if (item.type === 'shelter') drawShelter(ctx, item);
    else {
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.fillStyle = PAL.ore;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = PAL.woodDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawPlayer(ctx, g) {
  const p = g.player;
  const scale = p.drawScale || 3;
  ctx.save();
  ctx.translate(p.x, p.y);
  // ground shadow
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(4, 11 * scale, 15 * scale, 8 * scale, 0, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.scale(scale, scale);
  ctx.rotate(p.facing + Math.PI / 2);
  // cloak
  ctx.fillStyle = '#2c4743';
  ctx.beginPath();
  ctx.moveTo(-9, 9);
  ctx.lineTo(-8, -8);
  ctx.lineTo(0, -14);
  ctx.lineTo(8, -8);
  ctx.lineTo(9, 9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.paper;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // head
  ctx.fillStyle = '#1c302e';
  ctx.beginPath();
  ctx.arc(0, -10, 8.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PAL.paper;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#d7c49a';
  ctx.beginPath();
  ctx.arc(0, -8, 4.6, 0, TAU);
  ctx.fill();
  // legs
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(-7, 7, 5, 5);
  ctx.fillRect(3, 7, 5, 5);
  // arm holding lantern
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(6, -2);
  ctx.lineTo(12, -8);
  ctx.stroke();
  ctx.fillStyle = PAL.fireCore;
  ctx.beginPath();
  ctx.arc(14, -10, 4.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PAL.paper;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  if (p.spear) {
    ctx.strokeStyle = PAL.wood;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(11, 13);
    ctx.lineTo(12, -19);
    ctx.stroke();
    ctx.fillStyle = PAL.rock;
    ctx.beginPath();
    ctx.moveTo(12, -25);
    ctx.lineTo(9, -17);
    ctx.lineTo(15, -17);
    ctx.closePath();
    ctx.fill();
  }
  if (p.attackArc > 0) {
    ctx.strokeStyle = 'rgba(255,230,166,' + Math.min(1, p.attackArc * 4) + ')';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, p.spear ? 96 : 72, -1.0, 1.0);
    ctx.stroke();
  }
  ctx.restore();
  if (p.hitFlash > 0) {
    ctx.strokeStyle = 'rgba(255,120,110,' + Math.min(1, p.hitFlash * 2.2) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 18 * scale, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHound(ctx, c) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(c.scale * 1.8, c.scale * 1.8);
  ctx.rotate(c.facing);
  ctx.fillStyle = 'rgba(5,8,20,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 9, 26, 8, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PAL.gloom;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const [lx, ly] of [[-12, -9], [-12, 9], [10, -9], [10, 9]]) {
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx - 5, ly + 9);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.quadraticCurveTo(-32, -11, -38, -3);
  ctx.stroke();
  ctx.fillStyle = PAL.gloom;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 12, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, -8);
  ctx.lineTo(24, -7);
  ctx.lineTo(28, 0);
  ctx.lineTo(24, 7);
  ctx.lineTo(14, 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.lineTo(15, -19);
  ctx.lineTo(23, -9);
  ctx.moveTo(22, -6);
  ctx.lineTo(25, -18);
  ctx.lineTo(27, -6);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-12 + i * 8, -10);
    ctx.lineTo(-9 + i * 8, -17);
    ctx.lineTo(-5 + i * 8, -10);
    ctx.fill();
  }
  ctx.fillStyle = PAL.gloomEye;
  ctx.beginPath();
  ctx.arc(23, -3, 2.4, 0, TAU);
  ctx.arc(23, 4, 2.4, 0, TAU);
  ctx.fill();
  if (c.glowingEyes) {
    ctx.fillStyle = 'rgba(212,123,255,0.55)';
    ctx.beginPath();
    ctx.arc(23, -3, 6, 0, TAU);
    ctx.arc(23, 4, 6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawWasp(ctx, c, elapsed) {
  const hover = Math.sin(elapsed * 6 + c.phase) * 5;
  ctx.save();
  ctx.translate(c.x, c.y + hover);
  ctx.scale(c.scale * 1.8, c.scale * 1.8);
  ctx.rotate(c.facing);
  ctx.fillStyle = 'rgba(5,8,20,0.25)';
  ctx.beginPath();
  ctx.ellipse(2, 14 - hover * 0.4, 13, 4, 0, 0, TAU);
  ctx.fill();
  const flap = 0.7 + Math.sin(elapsed * 22 + c.phase) * 0.3;
  ctx.fillStyle = 'rgba(220,240,226,0.55)';
  ctx.strokeStyle = 'rgba(232,255,240,0.7)';
  ctx.lineWidth = 1;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * 0.5);
    ctx.beginPath();
    ctx.ellipse(-2, side * (11 + flap * 4), 13, 5.5, side * 0.6, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = PAL.wasp;
  ctx.beginPath();
  ctx.ellipse(-10, 0, 13, 8, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 2.6;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(-9 + i * 5, -7);
    ctx.lineTo(-9 + i * 5, 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#3b3a2a';
  ctx.beginPath();
  ctx.arc(5, 0, 7, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#3b3a2a';
  ctx.lineWidth = 1.4;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(9, side * 3);
    ctx.quadraticCurveTo(15, side * 8, 19, side * 12);
    ctx.moveTo(-2, side * 6);
    ctx.lineTo(-6, side * 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#f0d98a';
  ctx.beginPath();
  ctx.arc(8, -3, 1.5, 0, TAU);
  ctx.arc(8, 3, 1.5, 0, TAU);
  ctx.fill();
  if (c.glowingEyes) {
    ctx.fillStyle = 'rgba(255, 230, 166, 0.55)';
    ctx.beginPath();
    ctx.arc(8, -3, 5, 0, TAU);
    ctx.arc(8, 3, 5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawCreatureLabel(ctx, g, c, name) {
  const z = g.camera.zoom || 1;
  const scale = (c.scale || 1) * 1.8;
  const yOff = c.kind === 'hound' ? 52 * scale : 38 * scale;
  ctx.save();
  ctx.translate(c.x, c.y - yOff);
  ctx.scale(1 / z, 1 / z);
  ctx.fillStyle = 'rgba(8, 16, 16, 0.62)';
  rr(ctx, -58, -11, 116, 20, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 223, 198, 0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PAL.paper;
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 0, 0);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function drawActors(ctx, g) {
  const night = nightAmount(g.time);
  drawPlayer(ctx, g);
  for (const c of g.creatures) {
    if (c.respawn > 0) continue;
    c.glowingEyes = night > 0.2;
    if (c.kind === 'hound') {
      drawHound(ctx, c);
      drawCreatureLabel(ctx, g, c, 'GLOOMHOUND');
    } else {
      drawWasp(ctx, c, g.elapsed);
      drawCreatureLabel(ctx, g, c, 'WIRE WASP');
    }
  }
}

function drawRainGround(ctx, g) {
  if (g.weather !== 'rain') return;
  for (let i = 0; i < 22; i++) {
    const x = hash2(i, 31, g.seed) * WORLD.width;
    const y = hash2(i, 32, g.seed) * WORLD.height;
    ctx.strokeStyle = 'rgba(180,210,225,0.18)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 18);
    ctx.stroke();
  }
}

function toScreen(g, x, y) {
  const z = g.camera.zoom || 1;
  return {
    x: (x - g.camera.x - CANVAS.width / 2) * z + CANVAS.width / 2,
    y: (y - g.camera.y - CANVAS.height / 2) * z + CANVAS.height / 2,
  };
}

// Warm sky band and silhouette; no gradients inside particle loops.
function drawSkyWash(ctx, g) {
  const night = nightAmount(g.time);
  const W = CANVAS.width;
  const H = 180;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (night > 0.5) {
    sky.addColorStop(0, 'rgba(22,30,78,0.62)');
    sky.addColorStop(1, 'rgba(48,60,136,0.10)');
  } else {
    sky.addColorStop(0, 'rgba(255,212,146,0.42)');
    sky.addColorStop(1, 'rgba(255,180,120,0.08)');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const horizon = ctx.createRadialGradient(W / 2, 92, 12, W / 2, 92, 260);
  if (night > 0.5) {
    horizon.addColorStop(0, 'rgba(90,100,180,0.30)');
  } else {
    horizon.addColorStop(0, 'rgba(255,170,100,0.42)');
  }
  horizon.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = horizon;
  ctx.fillRect(0, 0, W, H);

  // treeline silhouette
  ctx.fillStyle = night > 0.5 ? 'rgba(8,12,30,0.62)' : 'rgba(34,46,34,0.52)';
  ctx.beginPath();
  ctx.moveTo(0, 108);
  for (let i = 0; i <= 24; i++) {
    const x = (i / 24) * W;
    const y = 88 + Math.sin(i * 1.7 + g.seed) * 12 + (i % 3) * 4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, 108);
  ctx.closePath();
  ctx.fill();

  if (night > 0.25) {
    for (let i = 0; i < 80; i++) {
      const x = hash2(i, 41, g.seed) * W;
      const y = hash2(i, 42, g.seed) * 160;
      ctx.fillStyle = 'rgba(232,236,255,' + (0.22 + hash2(i, 43, g.seed) * 0.4) * night + ')';
      ctx.fillRect(x, y, 1.6, 1.6);
    }
  }
}

function drawCelestialArc(ctx, g) {
  const { width: W } = CANVAS;
  const night = nightAmount(g.time);
  ctx.save();
  ctx.strokeStyle = night > 0.5 ? 'rgba(210,220,255,0.35)' : 'rgba(255,236,190,0.42)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 8]);
  ctx.beginPath();
  ctx.moveTo(160, 196);
  ctx.quadraticCurveTo(W / 2, 106, W - 160, 196);
  ctx.stroke();
  ctx.setLineDash([]);
  const day = g.time >= 0.22 && g.time <= 0.78;
  const p = day
    ? clamp01((g.time - 0.22) / 0.56)
    : clamp01(g.time >= 0.78 ? (g.time - 0.78) / 0.44 : (g.time + 0.22) / 0.44);
  const bx = 160 + (W - 320) * p;
  const by = 196 - 90 * Math.sin(Math.PI * p);
  if (day) {
    ctx.fillStyle = '#ffe1a0';
    ctx.strokeStyle = 'rgba(255,214,130,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, 12, 0, TAU);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + g.elapsed * 0.04;
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(a) * 16, by + Math.sin(a) * 16);
      ctx.lineTo(bx + Math.cos(a) * 22, by + Math.sin(a) * 22);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = PAL.moon;
    ctx.beginPath();
    ctx.arc(bx, by, 12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(48,60,136,0.92)';
    ctx.beginPath();
    ctx.arc(bx + 5, by - 4, 11, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = night > 0.5 ? 'rgba(220,228,255,0.7)' : 'rgba(255,236,190,0.78)';
  ctx.font = '10px ui-monospace, monospace';
  ctx.fillText(day ? 'SUN PATH' : 'MOON PATH', 166, 186);
  ctx.restore();
}

function drawAtmosphere(ctx, g) {
  const night = nightAmount(g.time);
  const W = CANVAS.width;
  const H = CANVAS.height;
  if (night > 0) {
    ctx.fillStyle = 'rgba(17,22,52,' + (0.58 * night).toFixed(3) + ')';
    ctx.fillRect(0, 0, W, H);
  }
  if (g.weather === 'rain') {
    ctx.fillStyle = 'rgba(28,38,64,0.14)';
    ctx.fillRect(0, 0, W, H);
  }
  if (night > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const light of lightSources(g.world, g.player)) {
      const p = toScreen(g, light.x, light.y);
      const radius = light.r * (g.camera.zoom || 1);
      const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, radius);
      grad.addColorStop(0, 'rgba(255,186,96,' + (0.5 * light.power * night).toFixed(3) + ')');
      grad.addColorStop(0.45, 'rgba(255,140,60,' + (0.18 * light.power * night).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2);
    }
    ctx.restore();
  }
  const vignette = ctx.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 780);
  vignette.addColorStop(0, 'rgba(10,16,18,0)');
  vignette.addColorStop(1, 'rgba(10,16,18,0.26)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
  if (g.weather === 'rain') {
    ctx.strokeStyle = 'rgba(205,228,236,0.32)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 120; i++) {
      const x = hash2(i, 51, g.seed) * W;
      const y = (hash2(i, 52, g.seed) * H + g.elapsed * 470) % (H + 60) - 30;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 9, y + 26);
      ctx.stroke();
    }
  }
  if (g.player.hitFlash > 0) {
    ctx.fillStyle = 'rgba(210,60,58,' + (0.26 * g.player.hitFlash).toFixed(3) + ')';
    ctx.fillRect(0, 0, W, H);
  }
}

function drawFloaters(ctx, g) {
  if (g.fx && g.fx.gather && g.fx.gather.t > 0) {
    const fx = g.fx.gather;
    const p = toScreen(g, fx.x, fx.y);
    ctx.save();
    ctx.globalAlpha = Math.min(1, fx.t * 1.6);
    ctx.fillStyle = PAL.parch;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('+' + fx.count + ' ' + fx.label, p.x, p.y - 34 - (1 - fx.t) * 22);
    ctx.restore();
  }
  if (g.toast && g.toast.t > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, g.toast.t * 2);
    ctx.font = 'bold 13px ui-monospace, monospace';
    const w = ctx.measureText(g.toast.text).width + 34;
    rr(ctx, CANVAS.width / 2 - w / 2, 82, w, 30, 6);
    ctx.fillStyle = PAL.parch;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = g.toast.red ? PAL.hp : PAL.ink;
    ctx.textAlign = 'center';
    ctx.fillText(g.toast.text, CANVAS.width / 2, 101);
    ctx.restore();
  }
}

function drawChartFrame(ctx, g) {
  const { width: W, height: H } = CANVAS;
  ctx.save();
  ctx.strokeStyle = 'rgba(232,223,198,0.20)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  ctx.strokeStyle = 'rgba(232,223,198,0.11)';
  ctx.lineWidth = 1;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.restore();
}

export function renderWorld(ctx, g) {
  const { width: W, height: H } = CANVAS;
  const z = g.camera.zoom || 1;
  const shake = g.shake || 0;
  const sx = shake ? Math.cos(g.elapsed * 71) * shake * 0.6 : 0;
  const sy = shake ? Math.cos(g.elapsed * 71) * shake * 0.6 : 0;

  ctx.fillStyle = PAL.grass3;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.translate(W / 2, H / 2);
  ctx.scale(z, z);
  ctx.translate(-W / 2, -H / 2);
  ctx.translate(-g.camera.x, -g.camera.y);
  drawGround(ctx, g);
  drawPond(ctx, g);
  drawBeacon(ctx, g);
  drawSites(ctx, g);
  drawBuilt(ctx, g);
  drawActors(ctx, g);
  drawRainGround(ctx, g);
  ctx.restore();

  drawSkyWash(ctx, g);
  drawCelestialArc(ctx, g);
  drawAtmosphere(ctx, g);
  drawFloaters(ctx, g);
  drawChartFrame(ctx, g);
}