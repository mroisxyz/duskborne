// The clock and warning share the same parchment language as the world.
// Draws the journal-style readouts the player consults at a glance.
// The field-journal HUD: survival bars, clock, pack, objective and warnings.
import { CANVAS, PAL, RECIPES, ITEMS } from './config.js';
import { drawItemIcon } from './render.js';
import { canCraft } from './crafting.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,16,0.34)';
  rr(ctx, x + 4, y + 5, w, h, 8);
  ctx.fill();
  ctx.fillStyle = PAL.parch;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(72,62,42,0.34)';
  ctx.lineWidth = 1;
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 5);
  ctx.stroke();
  ctx.restore();
}

function bar(ctx, x, y, w, h, value, color, label) {
  const v = Math.max(0, Math.min(1, value));
  ctx.fillStyle = 'rgba(30,42,38,0.26)';
  rr(ctx, x, y, w, h, 3);
  ctx.fill();
  ctx.fillStyle = color;
  rr(ctx, x, y, w * v, h, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(29,43,40,0.55)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 10; i++) {
    const px = x + (w * i) / 10;
    ctx.beginPath();
    ctx.moveTo(px, y + 1);
    ctx.lineTo(px, y + h - 1);
    ctx.stroke();
  }
  ctx.fillStyle = PAL.ink;
  ctx.font = '10px ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 2, y - 9);
  ctx.textAlign = 'right';
  ctx.fillText(Math.round(v * 100) + '%', x + w - 2, y - 9);
  ctx.textAlign = 'left';
}

function clockText(g) {
  const minutes = Math.floor(g.time * 1440) % 1440;
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');
  return hh + ':' + mm;
}

function drawDial(ctx, g, x, y) {
  const night = g.time < 0.22 || g.time > 0.78;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(29,43,40,0.10)';
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
    ctx.lineTo(Math.cos(a) * (i % 3 === 0 ? 19 : 22), Math.sin(a) * (i % 3 === 0 ? 19 : 22));
    ctx.stroke();
  }
  const p = night
    ? (g.time >= 0.78 ? (g.time - 0.78) / 0.44 : (g.time + 0.22) / 0.44)
    : (g.time - 0.22) / 0.56;
  const a = p * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = night ? '#424f8f' : '#b98232';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
  ctx.stroke();
  ctx.fillStyle = night ? '#424f8f' : '#c99a3c';
  ctx.beginPath();
  ctx.arc(Math.cos(a) * 19, Math.sin(a) * 19, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = night ? PAL.moon : PAL.fire;
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function nearestThreat(g) {
  let best = null;
  let distance = Infinity;
  for (const c of g.creatures) {
    if (c.respawn > 0) continue;
    const d = Math.hypot(c.x - g.player.x, c.y - g.player.y);
    if (d < distance) {
      distance = d;
      best = c;
    }
  }
  return { creature: best, distance };
}

export function drawHUD(ctx, g) {
  const p = g.player;
  ctx.save();
  ctx.textBaseline = 'middle';

  panel(ctx, 24, 22, 300, 124);
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('DUSKBORNE', 40, 47);
  ctx.font = '10px ui-monospace, monospace';
  ctx.fillStyle = PAL.inkSoft;
  ctx.fillText('FIELD CHRONICLE - CHART 07', 40, 66);
  bar(ctx, 40, 94, 268, 13, p.hp / 100, PAL.hp, 'HEALTH');
  bar(ctx, 40, 125, 268, 13, p.hunger / 100, PAL.hunger, 'HUNGER');

  panel(ctx, 340, 22, 616, 52);
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.fillText('OBJECTIVE', 356, 47);
  ctx.fillStyle = PAL.ore;
  ctx.beginPath();
  ctx.moveTo(450, 47);
  ctx.lineTo(456, 41);
  ctx.lineTo(462, 47);
  ctx.lineTo(456, 53);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(g.objective, 474, 48);

  panel(ctx, 972, 22, 284, 124);
  drawDial(ctx, g, 1008, 78);
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 23px ui-monospace, monospace';
  ctx.fillText(clockText(g), 1048, 67);
  ctx.font = '11px ui-monospace, monospace';
  ctx.fillStyle = PAL.inkSoft;
  ctx.fillText('DAY ' + g.day + '  -  ' + (g.weather === 'rain' ? 'RAIN' : 'CLEAR'), 1048, 94);
  ctx.fillText('SUNRISE 05:16', 1048, 113);

  const threat = nearestThreat(g);
  if (threat.creature && threat.distance < 780) {
    const name = threat.creature.kind === 'hound' ? 'GLOOMHOUND' : 'WIRE WASP';
    ctx.fillStyle = PAL.inkSoft;
    ctx.font = 'bold 10px ui-monospace, monospace';
    ctx.fillText('NEAREST THREAT', 986, 148);
    panel(ctx, 972, 154, 284, 34);
    ctx.fillStyle = PAL.hp;
    ctx.font = 'bold 13px ui-monospace, monospace';
    ctx.fillText('! ' + name + ' NEAR', 986, 171);
    ctx.fillStyle = PAL.inkSoft;
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(threat.distance) + ' paces', 1242, 171);
    ctx.textAlign = 'left';
  }

  panel(ctx, 24, 586, 430, 110);
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.fillText('PACK - 4 SLOTS', 40, 603);
  for (let i = 0; i < 4; i++) {
    const sx = 40 + i * 84;
    const sy = 616;
    ctx.fillStyle = i === p.selected ? 'rgba(224,170,72,0.26)' : 'rgba(29,43,40,0.12)';
    rr(ctx, sx, sy, 72, 70, 5);
    ctx.fill();
    ctx.strokeStyle = i === p.selected ? PAL.ore : 'rgba(29,43,40,0.6)';
    ctx.lineWidth = i === p.selected ? 2.6 : 1.3;
    ctx.stroke();
    ctx.fillStyle = PAL.inkSoft;
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText(String(i + 1), sx + 7, sy + 12);
    const slot = p.slots[i];
    if (slot) {
      drawItemIcon(ctx, slot.item, sx + 36, sy + 36, 1.05);
      ctx.fillStyle = PAL.ink;
      ctx.font = 'bold 13px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(String(slot.count), sx + 66, sy + 58);
      ctx.textAlign = 'left';
      ctx.fillStyle = PAL.inkSoft;
      ctx.font = '9px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[slot.item].label, sx + 36, sy + 66);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = 'rgba(29,43,40,0.3)';
      ctx.font = '10px ui-monospace, monospace';
      ctx.fillText('empty', sx + 22, sy + 40);
    }
  }
  ctx.fillStyle = PAL.inkSoft;
  ctx.font = '10px ui-monospace, monospace';
  ctx.fillText('Q', 380, 631);
  ctx.fillText('eat', 379, 649);
  ctx.fillText(ITEMS.berries.label.slice(0, 4), 366, 668);

  panel(ctx, 470, 586, 786, 110);
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.fillText('CRAFT - TAB TO CHANGE - C TO BUILD', 486, 602);
  for (let i = 0; i < RECIPES.length; i++) {
    const recipe = RECIPES[i];
    const cx = 486 + i * 190;
    const current = i === g.recipeIndex;
    const ready = canCraft(p, recipe);
    ctx.fillStyle = current ? 'rgba(224,170,72,0.35)' : 'rgba(29,43,40,0.10)';
    rr(ctx, cx, 612, 180, 46, 5);
    ctx.fill();
    ctx.strokeStyle = current ? PAL.ore : 'rgba(29,43,40,0.35)';
    ctx.lineWidth = current ? 2.2 : 1;
    ctx.stroke();
    ctx.fillStyle = PAL.ink;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(recipe.label, cx + 9, 626);
    ctx.fillStyle = ready ? '#3f6b4e' : PAL.inkSoft;
    ctx.font = '10px ui-monospace, monospace';
    const cost = Object.entries(recipe.cost).map(([k, v]) => v + ' ' + ITEMS[k].label.slice(0, 3)).join(' - ');
    ctx.fillText(cost, cx + 9, 644);
  }
  ctx.fillStyle = PAL.inkSoft;
  ctx.font = '11px ui-monospace, monospace';
  ctx.fillText('WASD move - E gather/rest - C craft - SPACE strike - Q eat - 1-4 pack - P pause - R restart', 486, 677);

  if (g.paused) {
    ctx.fillStyle = 'rgba(12,18,22,0.55)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    panel(ctx, 464, 310, 352, 100);
    ctx.fillStyle = PAL.ink;
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 352);
    ctx.font = '12px ui-monospace, monospace';
    ctx.fillText('PRESS P TO CONTINUE', 640, 384);
    ctx.textAlign = 'left';
  }
  if (g.dawnCard && (g.dawnTimer || 0) > 0) {
    ctx.fillStyle = 'rgba(8, 16, 16, 0.5)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    panel(ctx, 360, 170, 560, 340);
    ctx.fillStyle = PAL.ink;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DAWN AFTER NIGHT ' + (g.dawnCard.night || 0), 640, 232);
    ctx.font = 'bold 22px ui-monospace, monospace';
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('SHELTER TIER: ' + (g.dawnCard.shelterTier || 0), 640, 300);
    ctx.fillText('THREATS REPELLED: ' + (g.dawnCard.threats || 0), 640, 340);
    ctx.fillText('HUNGER REMAINING: ' + (g.dawnCard.hunger || 0) + '%', 640, 380);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}