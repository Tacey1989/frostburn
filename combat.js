// Combat logic for Frostbound Trials
//
// This module orchestrates a simple single-enemy encounter using a
// small custom deck and a handful of Frost Mage relics. The combat
// screen is fully dynamic: cards can be clicked to play them, energy
// is consumed, damage and block are resolved, statuses like Freeze
// persist for a turn and decay, and a short combat log describes
// actions as they occur. Enemies choose random intents from their
// pattern and act at the end of the player's turn. Victory and
// defeat conditions disable further interaction.

document.addEventListener('DOMContentLoaded', () => {
  // Grab references to all interactive and display elements. These IDs
  // correspond to elements defined in game.html. If you update the
  // markup you must mirror those changes here.
  const handEl = document.getElementById('hand');
  const drawCountEl = document.getElementById('draw-count');
  const discardCountEl = document.getElementById('discard-count');
  const exhaustCountEl = document.getElementById('exhaust-count');
  const logEl = document.getElementById('log-entries');
  const endTurnBtn = document.getElementById('end-turn');
  const enemyHpEl = document.getElementById('enemy-hp-value');
  const enemyBlockEl = document.getElementById('enemy-block-value');
  const enemyStatusEl = document.getElementById('enemy-status');
  const intentTextEl = document.getElementById('intent-text');
  const enemyNameEl = document.getElementById('enemy-name');
  const enemyImgEl = document.getElementById('enemy-img');
  const playerHpEl = document.getElementById('player-hp-value');
  const playerBlockEl = document.getElementById('player-block-value');
  const playerEnergyEl = document.getElementById('energy-value');
  const playerStatusEl = document.getElementById('player-status');
  const playerNameEl = document.getElementById('player-name');
  const relicBarEl = document.getElementById('relic-bar');

  // Initialise the player. This example uses fixed starting values.
  const player = {
    hp: 80,
    maxHp: 80,
    block: 0,
    energy: 3,
    maxEnergy: 3,
    statuses: {},
    relics: []
  };

  // Freeze tracking for Glacial Embrace. This global property is
  // incremented whenever freeze is applied. It is reset when a card
  // begins its resolution in playCard(). Exposed on window so the
  // resolver can modify it.
  window.freezeAppliedThisTurn = 0;

  // Load the player's selected class name from localStorage and
  // populate the UI.
  const selectedClass = localStorage.getItem('selectedClass') || 'Frostcaller';
  playerNameEl.textContent = selectedClass;

  // Prepare piles and hand. Draw, discard and exhaust piles hold
  // references to card objects. The hand holds cards currently
  // available to play.
  let drawPile = [];
  let discardPile = [];
  let exhaustPile = [];
  let hand = [];

  // Build the player's deck. For demonstration we use a small
  // selection of simple cards derived from the Frost Mage theme.
  function buildDeck() {
    const deck = [];
    // Four copies of Ice Spike: cheap attack that applies freeze
    for (let i = 0; i < 4; i++) {
      deck.push({
        name: 'Ice Spike',
        cost: 1,
        damage: 8,
        freeze: 1,
        tooltip: 'Deal 8 damage and apply ❄️ Freeze',
        rarity: 'common'
      });
    }
    // Three copies of Frost Block: gain block
    for (let i = 0; i < 3; i++) {
      deck.push({
        name: 'Frost Block',
        cost: 1,
        block: 12,
        tooltip: 'Gain 12 block',
        rarity: 'common'
      });
    }
    // Two copies of Mana Surge: generates energy
    for (let i = 0; i < 2; i++) {
      deck.push({
        name: 'Mana Surge',
        cost: 0,
        energy: 2,
        tooltip: 'Gain 2 energy',
        rarity: 'uncommon'
      });
    }
    // Two copies of Arcane Chill: applies freeze and draws
    for (let i = 0; i < 2; i++) {
      deck.push({
        name: 'Arcane Chill',
        cost: 1,
        freeze: 2,
        draw: 1,
        tooltip: 'Apply 2 Freeze. Draw 1 card',
        rarity: 'uncommon'
      });
    }
    // One copy of Flash Freeze: apply freeze and gain energy
    deck.push({
      name: 'Flash Freeze',
      cost: 0,
      freeze: 2,
      energy: 1,
      tooltip: 'Apply 2 Freeze. Gain 1 energy',
      rarity: 'uncommon'
    });
    // One copy of Shatterstrike: consume freeze for big damage
    deck.push({
      name: 'Shatterstrike',
      cost: 2,
      damage: 12,
      bonusPerFreeze: 5,
      consumeFreeze: true,
      tooltip: 'Deal 12 damage. Consume Freeze to deal 5 per stack',
      rarity: 'rare'
    });
    return deck;
  }

  // Fisher–Yates shuffle for arrays
  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  // Initialise piles and draw an opening hand
  function initDeck() {
    drawPile = buildDeck();
    discardPile = [];
    exhaustPile = [];
    shuffle(drawPile);
    drawCards(5);
    updatePileCounts();
  }

  // Draw N cards into hand, reshuffling discard into draw if needed
  function drawCards(n) {
    for (let i = 0; i < n; i++) {
      // If draw pile empty, reshuffle discard
      if (drawPile.length === 0) {
        if (discardPile.length === 0) break;
        shuffle(discardPile);
        drawPile = discardPile;
        discardPile = [];
      }
      if (drawPile.length === 0) break;
      const card = drawPile.shift();
      hand.push(card);
    }
    updatePileCounts();
    renderHand();
  }

  // Expose drawCards globally so card-resolver can call it
  window.drawCards = drawCards;

  // Exhaust a card: move it to the exhaust pile
  function exhaustCard(card) {
    exhaustPile.push(card);
    updatePileCounts();
  }
  window.exhaustCard = exhaustCard;

  // Discard a card: move it to the discard pile
  function discardCard(card) {
    discardPile.push(card);
    updatePileCounts();
  }

  // Update the draw/discard/exhaust counters
  function updatePileCounts() {
    drawCountEl.textContent = drawPile.length;
    discardCountEl.textContent = discardPile.length;
    exhaustCountEl.textContent = exhaustPile.length;
  }

  // Instantiate an enemy from the pool defined in enemies.js. Each
  // enemy is cloned and augmented with a statuses object and current
  // block. If an enemy has an image asset, combat.js will attempt
  // to construct a file path based on its name (lowercased, spaces
  // replaced with hyphens) and load that image. Otherwise a
  // placeholder image can be provided.
  const enemyList = Array.isArray(enemies) ? enemies : [];
  let currentEnemy = null;
  function initEnemy() {
    if (enemyList.length === 0) {
      // Fallback enemy if list is empty
      currentEnemy = {
        name: 'Unknown Foe',
        hp: 50,
        attack: 5,
        intentPattern: ['Attack'],
        block: 0,
        statuses: {},
        freezeImmune: false
      };
    } else {
      const base = enemyList[Math.floor(Math.random() * enemyList.length)];
      // Clone to avoid mutating the base definition
      currentEnemy = {
        name: base.name,
        hp: base.hp,
        maxHp: base.hp,
        attack: base.attack || 6,
        block: base.block || 0,
        statuses: {},
        intentPattern: base.intentPattern || ['Attack'],
        freezeImmune: base.freezeImmune || false
      };
    }
    chooseNextIntent();
    updateEnemyImage();
    // Expose the active enemy array for card-resolver. Even though
    // combat currently supports a single enemy, card-resolver
    // references window.allEnemies when applying AoE effects. Keeping
    // this list up-to-date ensures freezeAll and aoeDamage behave
    // correctly.
    window.allEnemies = [currentEnemy];
  }

  // Load enemy image from assets based on its name. If the file does
  // not exist, this will silently fail and the alt text remains.
  function updateEnemyImage() {
    if (!enemyImgEl) return;
    const formatted = currentEnemy.name.toLowerCase().replace(/\s+|\(|\)|'/g, '-');
    const path = `assets/enemies/${formatted}.png`;
    enemyImgEl.src = path;
    enemyImgEl.onerror = () => {
      enemyImgEl.src = '';
    };
  }

  // Relic handling. Grant only the starting relic to the player. The
  // Frost Mage begins with Frozen Core, which increases max and current
  // energy by one at the start of combat. No other relics are equipped
  // when entering battle. This keeps the starting loadout simple and
  // avoids unintended power spikes.
  function initRelics() {
    // Determine the starting relic name and clear any existing relics
    const startingRelicName = 'Frozen Core';
    player.relics = [];
    if (Array.isArray(frostMageRelics)) {
      const starter = frostMageRelics.find(r => r.name === startingRelicName);
      if (starter) {
        player.relics.push(starter);
      }
    }
    // Apply the Frozen Core effect: +1 max energy and +1 current energy
    player.relics.forEach(rel => {
      if (rel.name === 'Frozen Core') {
        player.maxEnergy += 1;
        player.energy += 1;
      }
    });
    renderRelics();
  }

  // Render relics into the bar with tooltips
  function renderRelics() {
    relicBarEl.innerHTML = '';
    player.relics.forEach(rel => {
      const el = document.createElement('div');
      el.classList.add('relic');
      el.textContent = rel.name;
      el.dataset.tooltip = rel.effect;
      relicBarEl.appendChild(el);
    });
  }

  // Choose the next enemy intent from its pattern
  function chooseNextIntent() {
    if (!currentEnemy.intentPattern || currentEnemy.intentPattern.length === 0) {
      currentEnemy.nextIntent = 'Attack';
    } else {
      const pattern = currentEnemy.intentPattern;
      currentEnemy.nextIntent = pattern[Math.floor(Math.random() * pattern.length)];
    }
  }

  // Convert intent keywords to displayable text. Icons could be added
  // here if desired.
  function formatIntent(intent) {
    switch (intent) {
      case 'Attack': return 'Attack';
      case 'Heavy Attack': return 'Heavy Attack';
      case 'Block': return 'Defend';
      case 'Debuff': return 'Debuff';
      case 'Buff': return 'Buff';
      default: return '?';
    }
  }

  // Render a statuses object into a container as icon/text pairs
  function renderStatuses(container, statuses) {
    container.innerHTML = '';
    Object.entries(statuses).forEach(([key, value]) => {
      if (value > 0) {
        const span = document.createElement('span');
        span.classList.add('status-icon');
        span.textContent = statusIcon(key) + 'x' + value;
        container.appendChild(span);
      }
    });
  }

  // Map status keys to emoji-like glyphs
  function statusIcon(key) {
    return {
      freeze: '❄️',
      burn: '🔥',
      weak: '💤',
      strength: '💪'
    }[key] || '🌀';
  }

  // Render the hand. Each card element shows its corner stats via chips,
  // type and rarity styling, and displays its name and description in
  // dedicated content area. We avoid duplicate stats lines and rely
  // solely on chips for cost, damage, block and freeze values.
  function renderHand() {
    handEl.innerHTML = '';
    hand.forEach((card, index) => {
      const div = document.createElement('div');
      div.classList.add('card');

      // Determine card type: default to Attack if it has a damage field,
      // otherwise Skill. Cards may set type explicitly on the object.
      const type = (card.type || (card.damage != null ? 'Attack' : 'Skill')).toLowerCase();
      div.classList.add(`type-${type}`);

      // Apply rarity glow class. Default to common if unspecified.
      const rarity = (card.rarity || 'common').toLowerCase();
      div.classList.add(`rarity-${rarity}`);

      // Compute a slug based on the card name.  This slug is used to
      // construct the image file path for the art panel below.  It is
      // not applied as a CSS class on the card because we removed
      // per-card background rules to avoid unintended colour changes.
      const slug = card.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

      // Build chips for corner stats. Only include chips when the
      // corresponding value exists on the card.
      const chips = [];
      if (card.cost != null) {
        chips.push(`<span class="chip chip-tl">⚡ ${card.cost}</span>`);
      }
      if (card.damage != null) {
        // Build a damage chip. If a bonus per freeze exists, display
        // the base damage on one line and the per-freeze bonus on a
        // second line for clarity. The per-freeze line uses a
        // slightly smaller font via the per-freeze class.
        let dmgHtml = `<span>💥 ${card.damage}`;
        if (card.bonusPerFreeze) {
          dmgHtml += `<br><span class="per-freeze">+${card.bonusPerFreeze}/❄️</span>`;
        }
        dmgHtml += '</span>';
        chips.push(`<span class="chip chip-tr">${dmgHtml}</span>`);
      }
      if (card.block != null) {
        chips.push(`<span class="chip chip-br">🛡️ ${card.block}</span>`);
      }
      if (card.freeze != null) {
        chips.push(`<span class="chip chip-bl">❄️ ${card.freeze}</span>`);
      }

      // Compose the content area: name and description.  We wrap this in
      // a container to allow margin adjustments separate from the chips.
      const nameHtml = `<strong class="card-name">${card.name}</strong>`;
      const descHtml = card.tooltip ? `<div class="card-desc">${card.tooltip}</div>` : '';
      const contentHtml = `<div class="card-content">${nameHtml}${descHtml}</div>`;

      // Build an art frame.  The image source is determined by the
      // slugified card name.  If the image does not exist, the
      // onerror handler hides the image element, leaving an empty
      // frame.  This ensures that missing art assets do not break the
      // layout.
      const artHtml = `<div class="card-art"><img src="assets/cards/${slug}.png" alt="${card.name}" onerror="this.style.display='none'" /></div>`;

      // Assemble the card markup: chips overlay the card via absolute
      // positioning, followed by the art frame and the main content.
      div.innerHTML = chips.join('') + artHtml + contentHtml;

      // Attach click handler
      div.addEventListener('click', () => {
        playCard(index);
      });
      handEl.appendChild(div);
    });
  }

  // Play a card from hand. Handles cost, resolves its effect via
  // resolveCardEffect, then discards or exhausts the card.
  function playCard(index) {
    const card = hand[index];
    if (!card) return;
    if (player.energy < (card.cost || 0)) {
      log('Not enough energy!');
      return;
    }
    // Spend energy
    player.energy -= card.cost || 0;
    // Remove from hand
    hand.splice(index, 1);
    // Resolve effect
    resolveCardEffect(card, currentEnemy, player);
    // Check for Glacial Embrace relic: heal if sufficient freeze applied
    if (player.relics.some(r => r.name === 'Glacial Embrace') && window.freezeAppliedThisTurn >= 3) {
      player.hp = Math.min(player.maxHp, player.hp + 2);
      log('Glacial Embrace heals you for 2 HP');
    }
    // Exhaust or discard
    if (card.exhaust) {
      exhaustCard(card);
    } else {
      discardCard(card);
    }
    updateUI();
    renderHand();
    checkVictory();
  }

  // Log a message to the combat log
  function log(message) {
    const li = document.createElement('li');
    li.textContent = message;
    logEl.appendChild(li);
    logEl.scrollTop = logEl.scrollHeight;
  }

  // Update all UI elements for player and enemy
  function updateUI() {
    // Enemy
    enemyNameEl.textContent = currentEnemy.name;
    enemyHpEl.textContent = Math.max(0, currentEnemy.hp);
    enemyBlockEl.textContent = currentEnemy.block || 0;
    renderStatuses(enemyStatusEl, currentEnemy.statuses);
    intentTextEl.textContent = formatIntent(currentEnemy.nextIntent);
    // Player
    playerHpEl.textContent = Math.max(0, player.hp);
    playerBlockEl.textContent = player.block;
    playerEnergyEl.textContent = player.energy;
    renderStatuses(playerStatusEl, player.statuses);
  }

  // --- Global Exposures ---
  // The card resolver module (card-resolver.js) expects to find global
  // log() and updateUI() functions so it can write to the combat log
  // and refresh the interface after applying card effects.  Attach
  // these helpers to the window here.  Without this, resolveCardEffect
  // falls back to silent mode.
  window.log = log;
  window.updateUI = updateUI;

  // Enemy performs its action. Freeze will skip its turn. After the
  // action, statuses decay by one stack.
  function enemyAction() {
    // If frozen, skip action and reduce freeze
    if (currentEnemy.statuses.freeze && currentEnemy.statuses.freeze > 0) {
      log(`${currentEnemy.name} is frozen and skips its action.`);
      currentEnemy.statuses.freeze -= 1;
      return;
    }
    switch (currentEnemy.nextIntent) {
      case 'Attack': {
        let dmg = currentEnemy.attack || 0;
        // Strength adds flat damage per stack
        if (currentEnemy.statuses.strength) {
          dmg += currentEnemy.statuses.strength * 2;
        }
        // Weak reduces damage
        if (currentEnemy.statuses.weak) {
          dmg = Math.floor(dmg * 0.75);
        }
        // Resolve against player block
        let blocked = Math.min(player.block, dmg);
        player.block -= blocked;
        dmg -= blocked;
        if (dmg > 0) {
          player.hp -= dmg;
          log(`${currentEnemy.name} attacks for ${dmg} damage.`);
        } else {
          log(`${currentEnemy.name} attacks but you block all damage.`);
        }
        break;
      }
      case 'Heavy Attack': {
        let dmg = (currentEnemy.attack || 0) * 2;
        if (currentEnemy.statuses.strength) {
          dmg += currentEnemy.statuses.strength * 2;
        }
        if (currentEnemy.statuses.weak) {
          dmg = Math.floor(dmg * 0.75);
        }
        let blocked = Math.min(player.block, dmg);
        player.block -= blocked;
        dmg -= blocked;
        if (dmg > 0) {
          player.hp -= dmg;
          log(`${currentEnemy.name} performs a heavy attack for ${dmg} damage.`);
        } else {
          log(`${currentEnemy.name}'s heavy attack is fully blocked.`);
        }
        break;
      }
      case 'Block': {
        // Some enemies define a specific block amount. If none, default to 8.
        const amount = currentEnemy.blockGain || currentEnemy.block || 8;
        currentEnemy.block += amount;
        log(`${currentEnemy.name} gains ${amount} block.`);
        break;
      }
      case 'Debuff': {
        // Apply one stack of Weak to the player
        player.statuses.weak = (player.statuses.weak || 0) + 1;
        log(`${currentEnemy.name} applies Weak to you.`);
        break;
      }
      case 'Buff': {
        currentEnemy.statuses.strength = (currentEnemy.statuses.strength || 0) + 1;
        log(`${currentEnemy.name} grows stronger.`);
        break;
      }
      default: {
        // Fallback: do nothing
        log(`${currentEnemy.name} hesitates.`);
        break;
      }
    }
  }

  // Reduce all status counters by one at end of round
  function decayStatuses(statuses) {
    Object.keys(statuses).forEach(key => {
      if (statuses[key] > 0) statuses[key] -= 1;
    });
  }

  // Check for victory or defeat and disable the end turn button if the
  // battle has concluded.
  function checkVictory() {
    if (currentEnemy.hp <= 0) {
      currentEnemy.hp = 0;
      log(`You defeated the ${currentEnemy.name}!`);
      endTurnBtn.disabled = true;
      handEl.innerHTML = '';
    }
    if (player.hp <= 0) {
      player.hp = 0;
      log('You are defeated...');
      endTurnBtn.disabled = true;
      handEl.innerHTML = '';
    }
  }

  // Start of player's turn: reset block, restore energy and draw up to
  // five cards in hand. Called after enemy actions resolve.
  function startPlayerTurn() {
    player.block = 0;
    player.energy = player.maxEnergy;
    // Reset freeze counter at the beginning of the turn for Glacial Embrace
    window.freezeAppliedThisTurn = 0;
    // Draw to a hand of up to 5 cards
    if (hand.length < 5) {
      drawCards(5 - hand.length);
    }
    updateUI();
    renderHand();
  }

  // End the player's turn: decay statuses, run the enemy action,
  // then begin the next player turn if no one has died.
  function endTurn() {
    // Status decay on both actors
    decayStatuses(player.statuses);
    decayStatuses(currentEnemy.statuses);
    // Enemy acts
    enemyAction();
    checkVictory();
    if (player.hp > 0 && currentEnemy.hp > 0) {
      // Choose the enemy's next intent for the upcoming turn
      chooseNextIntent();
      // Begin a new player turn
      startPlayerTurn();
      log('--- New Turn ---');
    }
  }

  // Bind the end turn button
  endTurnBtn.addEventListener('click', () => {
    endTurn();
  });

  // Initialise the battle
  function init() {
    initEnemy();
    initRelics();
    initDeck();
    updateUI();
  }

  init();
});