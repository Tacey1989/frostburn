Frostbound Trials - Clean Build

This folder contains a modular, isolated build:
- Start screen: index.html + script.js + style.css
- Map: map.html + map.js + map-style.css
- Combat: combat.html + combat.js + combat-style.css + card-resolver.js
- Data (namespaced): /data/frost-mage.cards.js, /data/frost-mage.relics.inactive.js, /data/frost-mage.relics.active.js
- Shared persistence: save.js
- Assets placeholders in /assets to avoid missing-file errors

Swap relic mode by changing the script include in combat.html between:
  data/frost-mage.relics.inactive.js  (default, relics not auto-granted)
  data/frost-mage.relics.active.js    (active mode, still requires unlocks in save)
