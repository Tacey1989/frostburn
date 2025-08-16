
// Enemy List
const enemies = [
  { name: 'Goblin Scout', hp: 20, attack: 4, intentPattern: ['Attack'] },
  { name: 'Frost Wraith', hp: 40, attack: 6, intentPattern: ['Attack', 'Debuff'] },
  { name: 'Chillfang Wolf', hp: 35, attack: 8, block: 5, intentPattern: ['Attack', 'Block'] },
  { name: 'Ice Elemental', hp: 50, attack: 7, freezeImmune: true, intentPattern: ['Block', 'Attack'] },
  { name: 'Glacier Golem (Boss)', hp: 120, attack: 12, block: 10, freezeImmune: true, intentPattern: ['Attack', 'Heavy Attack', 'Block'] }
];
