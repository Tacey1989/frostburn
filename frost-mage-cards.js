const frostMageCardPool = [
  {
    "name": "Ice Spike",
    "type": "Attack",
    "rarity": "Common",
    "cost": 1,
    "description": "Deal 8 damage. Apply 1 Freeze.",
    "effects": [
      "damage",
      "applyFreeze"
    ],
    "upgrade": {
      "description": "Deal 11 damage. Apply 2 Freeze.",
      "effects": [
        "damage",
        "applyFreeze"
      ]
    }
  },
  {
    "name": "Frost Block",
    "type": "Skill",
    "rarity": "Common",
    "cost": 1,
    "description": "Gain 12 Block.",
    "effects": [
      "block"
    ],
    "upgrade": {
      "description": "Gain 16 Block.",
      "effects": [
        "block"
      ]
    }
  },
  {
    "name": "Mana Surge",
    "type": "Skill",
    "rarity": "Uncommon",
    "cost": 0,
    "description": "Gain 2 Energy.",
    "effects": [
      "gainEnergy"
    ],
    "upgrade": {
      "description": "Gain 3 Energy.",
      "effects": [
        "gainEnergy"
      ]
    }
  },
  {
    "name": "Arcane Chill",
    "type": "Skill",
    "rarity": "Uncommon",
    "cost": 1,
    "description": "Apply 2 Freeze. Draw 1 card.",
    "effects": [
      "applyFreeze",
      "draw"
    ],
    "upgrade": {
      "description": "Apply 3 Freeze. Draw 2 cards.",
      "effects": [
        "applyFreeze",
        "draw"
      ]
    }
  },
  {
    "name": "Flash Freeze",
    "type": "Skill",
    "rarity": "Uncommon",
    "cost": 0,
    "description": "Apply 2 Freeze. Gain 1 Energy.",
    "effects": [
      "applyFreeze",
      "gainEnergy"
    ],
    "upgrade": {
      "description": "Apply 3 Freeze. Gain 1 Energy.",
      "effects": [
        "applyFreeze",
        "gainEnergy"
      ]
    }
  },
  {
    "name": "Shatterstrike",
    "type": "Attack",
    "rarity": "Uncommon",
    "cost": 2,
    "description": "Deal 12 damage. Consume Freeze to deal 5 bonus per stack.",
    "effects": [
      "damage",
      "consumeFreeze",
      "bonusPerFreeze"
    ],
    "upgrade": {
      "description": "Deal 16 damage. Consume Freeze to deal 6 bonus per stack.",
      "effects": [
        "damage",
        "consumeFreeze",
        "bonusPerFreeze"
      ]
    }
  },
  {
    "name": "Chill Touch",
    "type": "Attack",
    "rarity": "Common",
    "cost": 1,
    "description": "Deal 6 damage. Apply 1 Freeze.",
    "effects": [
      "damage",
      "applyFreeze"
    ],
    "upgrade": {
      "description": "Deal 9 damage. Apply 2 Freeze.",
      "effects": [
        "damage",
        "applyFreeze"
      ]
    }
  },
  {
    "name": "Ice Lance",
    "type": "Attack",
    "rarity": "Common",
    "cost": 1,
    "description": "Deal 8 damage. If the enemy is Frozen, deal 4 more.",
    "effects": [
      "damage",
      "bonusIfFrozen"
    ],
    "upgrade": {
      "description": "Deal 10 damage. If Frozen, deal 6 more.",
      "effects": [
        "damage",
        "bonusIfFrozen"
      ]
    }
  },
  {
    "name": "Frost Armor",
    "type": "Skill",
    "rarity": "Common",
    "cost": 1,
    "description": "Gain 6 Block. If you have Freeze active, gain 2 more.",
    "effects": [
      "block",
      "blockBonusIfFreeze"
    ],
    "upgrade": {
      "description": "Gain 9 Block. If you have Freeze active, gain 4 more.",
      "effects": [
        "block",
        "blockBonusIfFreeze"
      ]
    }
  },
  {
    "name": "Frigid Barrier",
    "type": "Skill",
    "rarity": "Common",
    "cost": 1,
    "description": "Gain 8 Block. Apply 1 Freeze to attacker when hit.",
    "effects": [
      "block",
      "reactiveFreeze"
    ],
    "upgrade": {
      "description": "Gain 10 Block. Apply 2 Freeze to attacker when hit.",
      "effects": [
        "block",
        "reactiveFreeze"
      ]
    }
  },
  {
    "name": "Frozen Insight",
    "type": "Skill",
    "rarity": "Common",
    "cost": 0,
    "description": "Draw 2 cards. Discard 1 card.",
    "effects": [
      "draw",
      "discard"
    ],
    "upgrade": {
      "description": "Draw 3 cards. Discard 1 card.",
      "effects": [
        "draw",
        "discard"
      ]
    }
  },
  {
    "name": "Frost Nova",
    "type": "Attack",
    "rarity": "Rare",
    "cost": 2,
    "description": "Deal 10 damage to all enemies. Apply 1 Freeze.",
    "effects": [
      "aoeDamage",
      "applyFreeze"
    ],
    "upgrade": {
      "description": "Deal 14 damage to all enemies. Apply 2 Freeze.",
      "effects": [
        "aoeDamage",
        "applyFreeze"
      ]
    }
  },
  {
    "name": "Glacial Rebirth",
    "type": "Skill",
    "rarity": "Rare",
    "cost": 2,
    "description": "Exhaust your hand. Gain 1 Energy and draw 3 cards.",
    "effects": [
      "exhaustHand",
      "gainEnergy",
      "draw"
    ],
    "upgrade": {
      "description": "Exhaust your hand. Gain 2 Energy and draw 4 cards.",
      "effects": [
        "exhaustHand",
        "gainEnergy",
        "draw"
      ]
    }
  },
  {
    "name": "Frozen Core",
    "type": "Power",
    "rarity": "Legendary",
    "cost": 3,
    "description": "Gain 1 max Energy. At start of combat, apply 3 Freeze.",
    "effects": [
      "maxEnergyUp",
      "startOfCombatEffect"
    ],
    "upgrade": {
      "description": "Gain 1 max Energy. At start of combat, apply 5 Freeze.",
      "effects": [
        "maxEnergyUp",
        "startOfCombatEffect"
      ]
    }
  },
  {
    "name": "Divinity Nova",
    "type": "Attack",
    "rarity": "Legendary",
    "cost": 3,
    "description": "If all 5 Frost Set Relics are owned, deal 30 AoE damage and apply 5 Freeze.",
    "effects": [
      "aoeDamage",
      "applyFreeze",
      "checkRelicSet"
    ],
    "upgrade": {
      "description": "If all 5 Frost Set Relics are owned, deal 40 AoE damage and apply 6 Freeze.",
      "effects": [
        "aoeDamage",
        "applyFreeze",
        "checkRelicSet"
      ]
    }
  },
  {
    "name": "Snowball Toss",
    "type": "Attack",
    "rarity": "Common",
    "cost": 0,
    "description": "Deal 4 damage. Apply 1 Freeze.",
    "effects": [
      "damage",
      "applyFreeze"
    ],
    "upgrade": {
      "description": "Deal 6 damage. Apply 2 Freeze.",
      "effects": [
        "damage",
        "applyFreeze"
      ]
    }
  },
  {
    "name": "Glacial Step",
    "type": "Skill",
    "rarity": "Common",
    "cost": 1,
    "description": "Gain 6 Block. Draw 1 card.",
    "effects": [
      "block",
      "draw"
    ],
    "upgrade": {
      "description": "Gain 8 Block. Draw 2 cards.",
      "effects": [
        "block",
        "draw"
      ]
    }
  },
  {
    "name": "Frozen Veil",
    "type": "Skill",
    "rarity": "Common",
    "cost": 1,
    "description": "Gain 8 Block. Apply 1 Freeze.",
    "effects": [
      "block",
      "applyFreeze"
    ],
    "upgrade": {
      "description": "Gain 10 Block. Apply 2 Freeze.",
      "effects": [
        "block",
        "applyFreeze"
      ]
    }
  },
  {
    "name": "Winter’s Grasp",
    "type": "Attack",
    "rarity": "Common",
    "cost": 1,
    "description": "Deal 7 damage.",
    "effects": [
      "damage"
    ],
    "upgrade": {
      "description": "Deal 10 damage.",
      "effects": [
        "damage"
      ]
    }
  },
  {
    "name": "Crystallize",
    "type": "Skill",
    "rarity": "Common",
    "cost": 0,
    "description": "Gain 1 Energy.",
    "effects": [
      "gainEnergy"
    ],
    "upgrade": {
      "description": "Gain 2 Energy.",
      "effects": [
        "gainEnergy"
      ]
    }
  },
  {
    "name": "Snowblind",
    "type": "Skill",
    "rarity": "Common",
    "cost": 1,
    "description": "Gain 5 Block. Apply 2 Freeze.",
    "effects": [
      "block",
      "applyFreeze"
    ],
    "upgrade": {
      "description": "Gain 8 Block. Apply 2 Freeze.",
      "effects": [
        "block",
        "applyFreeze"
      ]
    }
  },
  {
    "name": "Frost Surge",
    "type": "Skill",
    "rarity": "Uncommon",
    "cost": 1,
    "description": "Gain 1 Energy. Draw 2 cards.",
    "effects": [
      "gainEnergy",
      "draw"
    ],
    "upgrade": {
      "description": "Gain 1 Energy. Draw 3 cards.",
      "effects": [
        "gainEnergy",
        "draw"
      ]
    }
  },
  {
    "name": "Rimeburst",
    "type": "Attack",
    "rarity": "Uncommon",
    "cost": 1,
    "description": "Deal 8 damage. +3 damage per Freeze on enemy.",
    "effects": [
      "damage",
      "bonusPerFreeze"
    ],
    "upgrade": {
      "description": "Deal 10 damage. +4 per Freeze.",
      "effects": [
        "damage",
        "bonusPerFreeze"
      ]
    }
  },
  {
    "name": "Shiverstrike",
    "type": "Attack",
    "rarity": "Uncommon",
    "cost": 1,
    "description": "Deal 10 damage.",
    "effects": [
      "damage"
    ],
    "upgrade": {
      "description": "Deal 13 damage.",
      "effects": [
        "damage"
      ]
    }
  },
  {
    "name": "Glint of Ice",
    "type": "Skill",
    "rarity": "Uncommon",
    "cost": 0,
    "description": "Draw 2 cards.",
    "effects": [
      "draw"
    ],
    "upgrade": {
      "description": "Draw 3 cards.",
      "effects": [
        "draw"
      ]
    }
  },
  {
    "name": "Absolute Zero",
    "type": "Skill",
    "rarity": "Rare",
    "cost": 1,
    "description": "Apply 3 Freeze.",
    "effects": [
      "applyFreeze"
    ],
    "upgrade": {
      "description": "Apply 4 Freeze.",
      "effects": [
        "applyFreeze"
      ]
    }
  },
  {
    "name": "Permafrost Barrier",
    "type": "Skill",
    "rarity": "Rare",
    "cost": 2,
    "description": "Gain 20 Block.",
    "effects": [
      "block"
    ],
    "upgrade": {
      "description": "Gain 26 Block.",
      "effects": [
        "block"
      ]
    }
  },
  {
    "name": "Blizzard Surge",
    "type": "Attack",
    "rarity": "Rare",
    "cost": 2,
    "description": "Deal 16 damage to all enemies.",
    "effects": [
      "aoeDamage"
    ],
    "upgrade": {
      "description": "Deal 20 damage to all enemies.",
      "effects": [
        "aoeDamage"
      ]
    }
  },
  {
    "name": "Worldbreaker Shard",
    "type": "Attack",
    "rarity": "Legendary",
    "cost": 3,
    "description": "Deal 30 damage.",
    "effects": [
      "damage"
    ],
    "upgrade": {
      "description": "Deal 36 damage.",
      "effects": [
        "damage"
      ]
    }
  },
  {
    "name": "Frozen Eternity",
    "type": "Power",
    "rarity": "Legendary",
    "cost": 3,
    "description": "At end of turn, apply 2 Freeze to all enemies.",
    "effects": [
      "passiveFreeze"
    ],
    "upgrade": {
      "description": "At end of turn, apply 3 Freeze to all enemies.",
      "effects": [
        "passiveFreeze"
      ]
    }
  }
];
