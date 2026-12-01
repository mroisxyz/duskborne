// Completed crafts are reflected immediately in the survival equations.
// Spends gathered materials to buy a concrete survival advantage.
// Crafting rules: each recipe spends one resource to buy a survival advantage.
import { RECIPES } from './config.js';
import { itemCount, spendItems } from './player.js';

export function canCraft(player, recipe) {
  return Object.entries(recipe.cost).every(([item, need]) => itemCount(player, item) >= need);
}

export function craftRecipe(recipe, player, world, game) {
  if (!canCraft(player, recipe)) return false;
  spendItems(player, recipe.cost);
  if (recipe.id === 'campfire') {
    world.built.push({ type: 'campfire', x: player.x + 48, y: player.y + 10 });
    player.hasCampfire = true;
  } else if (recipe.id === 'spear') {
    player.spear = true;
  } else if (recipe.id === 'lantern') {
    world.built.push({ type: 'lantern', x: player.x, y: player.y });
    player.lantern = true;
  } else if (recipe.id.startsWith('shelter')) {
    const tier = Number(recipe.id.replace('shelter', '')) || 1;
    world.built.push({ type: 'shelter', x: player.x - 62, y: player.y - 18, tier });
    player.shelter = true;
    player.shelterTier = Math.max(player.shelterTier || 0, tier);
  }
  game.toast = { text: recipe.label + ' RAISED  ·  ' + recipe.note, t: 2.6 };
  game.recipeIndex = (game.recipeIndex + 1) % RECIPES.length;
  return true;
}
