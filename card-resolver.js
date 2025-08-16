// card-resolver.js
//
// This module defines resolveCardEffect(), which interprets the
// properties of a card object and applies its effects to the
// specified enemy and player. It exposes resolveCardEffect on the
// global window so combat.js can call it. The function handles
// damage, block, freeze, energy gain, card draw and shatter effects.

(function() {
  /**
   * Deal damage to an enemy, respecting its current block. Any excess
   * damage reduces the enemy's HP. Negative values are clamped.
   * @param {Object} enemy Target enemy object
   * @param {number} dmg Raw damage amount
   */
  function applyDamage(enemy, dmg) {
    if (!enemy) return;
    let remaining = dmg;
    // apply to block first
    const blocked = Math.min(enemy.block || 0, remaining);
    enemy.block = Math.max(0, (enemy.block || 0) - blocked);
    remaining -= blocked;
    if (remaining > 0) {
      enemy.hp -= remaining;
    }
  }

  /**
   * Apply freeze stacks to an enemy if it is not immune. Also updates
   * the global freezeAppliedThisTurn counter and applies relic bonus
   * effects such as Weak and block reduction.
   * @param {Object} enemy Target enemy
   * @param {Object} player Player casting the freeze
   * @param {number} stacks Number of freeze stacks
   */
  function applyFreeze(enemy, player, stacks) {
    if (!enemy || stacks <= 0) return;
    if (!enemy.freezeImmune) {
      enemy.statuses.freeze = (enemy.statuses.freeze || 0) + stacks;
      // increment global counter so Glacial Embrace can trigger
      window.freezeAppliedThisTurn = (window.freezeAppliedThisTurn || 0) + stacks;
      // Staff Gem: Sapphire applies Weak when Freeze is applied
      if (player.relics && player.relics.some(r => r.name === 'Staff Gem: Sapphire')) {
        enemy.statuses.weak = (enemy.statuses.weak || 0) + stacks;
      }
      // Staff Gem: Opal reduces enemy block when freeze hits
      if (player.relics && player.relics.some(r => r.name === 'Staff Gem: Opal')) {
        enemy.block = Math.max(0, (enemy.block || 0) - 5 * stacks);
      }
    }
  }

  /**
   * Resolve the effects of a single card. Supported fields on the
   * card object are:
   *  - damage: base damage value
   *  - block: block gained by the player
   *  - freeze: stacks of freeze applied to the enemy
   *  - energy: energy gained by the player
   *  - draw: number of cards to draw
   *  - bonusPerFreeze: bonus damage per stack of freeze on the enemy
   *  - consumeFreeze: whether to consume all freeze stacks on the enemy
   *
   * Additional relic interactions are implemented here: Heart of Ice
   * adds +1 damage per stack of freeze consumed when using a card
   * with a bonusPerFreeze property. This function will call the
   * globally exposed updateUI() and log() functions if available.
   *
   * @param {Object} card The card being played
   * @param {Object} enemy The current enemy
   * @param {Object} player The player
   */
  function resolveCardEffect(card, enemy, player) {
    if (!card) return;
    // Track whether we dealt damage for logging
    let totalDamage = 0;
    // Damage calculation
    if (card.damage != null) {
      let dmg = card.damage;
      // Additional bonus damage per freeze stack
      if (card.bonusPerFreeze) {
        const stacks = enemy.statuses.freeze || 0;
        dmg += stacks * card.bonusPerFreeze;
        // Heart of Ice: increase damage by 1 per stack of freeze consumed
        if (player.relics && player.relics.some(r => r.name === 'Heart of Ice')) {
          dmg += stacks;
        }
      }
      applyDamage(enemy, dmg);
      totalDamage = dmg;
      // Consume freeze stacks if specified
      if (card.consumeFreeze && enemy.statuses.freeze) {
        enemy.statuses.freeze = 0;
      }
    }
    // Grant block to the player
    if (card.block != null) {
      player.block += card.block;
    }
    // Apply freeze to the enemy
    if (card.freeze != null) {
      applyFreeze(enemy, player, card.freeze);
    }
    // Grant energy to the player (clamped to maxEnergy)
    if (card.energy != null) {
      player.energy = Math.min(player.maxEnergy, player.energy + card.energy);
    }
    // Draw cards from draw pile
    if (card.draw != null && typeof window.drawCards === 'function') {
      window.drawCards(card.draw);
    }
    // Write a message to the combat log if available
    if (typeof window.log === 'function') {
      let msg = `${card.name} played.`;
      if (totalDamage > 0) {
        msg += ` Dealt ${totalDamage} damage.`;
      }
      if (card.block) {
        msg += ` Gained ${card.block} block.`;
      }
      if (card.freeze) {
        msg += ` Applied ${card.freeze} freeze.`;
      }
      window.log(msg.trim());
    }
    // Update the UI after changes
    if (typeof window.updateUI === 'function') {
      window.updateUI();
    }
  }

  // Export globally
  window.resolveCardEffect = resolveCardEffect;
})();