
// save.js — Handles saving/loading and unlockables

// The key used to persist the player's current run.  
// Previously this was named 'frostboundSave' in other parts of the code (see script.js).  
// To ensure consistency across modules, we rename the save key here.  
// If you ever need to reset a run, remove this key from localStorage.  
const SAVE_KEY = 'frostboundSave';
const UNLOCKS_KEY = 'frostUnlocks';

function saveGame(data) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  return raw ? JSON.parse(raw) : null;
}

function clearGameSave() {
  localStorage.removeItem(SAVE_KEY);
}

function saveUnlocks(data) {
  localStorage.setItem(UNLOCKS_KEY, JSON.stringify(data));
}

function loadUnlocks() {
  const raw = localStorage.getItem(UNLOCKS_KEY);
  if (raw) return JSON.parse(raw);
  const initial = { relics: [], cards: [] };
  saveUnlocks(initial);
  return initial;
}

function unlockCard(cardName) {
  const unlocks = loadUnlocks();
  if (!unlocks.cards.includes(cardName)) {
    unlocks.cards.push(cardName);
    saveUnlocks(unlocks);
  }
}

function unlockRelic(relicName) {
  const unlocks = loadUnlocks();
  if (!unlocks.relics.includes(relicName)) {
    unlocks.relics.push(relicName);
    saveUnlocks(unlocks);
  }
}
