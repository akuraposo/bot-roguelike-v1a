// 2-card-library.js — the 28-card library. Two signature families:
//   THORN  — plant Thorn on an enemy; it bursts for damage every turn and
//            spreads to the survivors when its host dies.
//   GROWTH — cards that grow stronger when played in an unbroken sequence;
//            the chain counter is shown on screen and feeds every Growth card.
'use strict';

// art: which procedural illustration module 8 paints in the card window.
// target: true = click an enemy after choosing the card.
var CARDS = [
  // --- starter deck pieces ---------------------------------------------------
  { id: 'briar-strike', name: 'Briar Strike', cost: 1, type: 'Attack', rarity: 'Starter', art: 'thorn', dmg: 7, thorn: 2, target: true },
  { id: 'bark-guard', name: 'Bark Guard', cost: 1, type: 'Skill', rarity: 'Starter', art: 'bark', block: 8 },
  { id: 'seed-spark', name: 'Seed Spark', cost: 0, type: 'Attack', rarity: 'Starter', art: 'seed', dmg: 4, growth: true, target: true },
  // --- common attacks ---------------------------------------------------------
  { id: 'thorn-lash', name: 'Thorn Lash', cost: 1, type: 'Attack', rarity: 'Common', art: 'lash', dmg: 6, thorn: 4, target: true },
  { id: 'root-snare', name: 'Root Snare', cost: 1, type: 'Attack', rarity: 'Common', art: 'root', dmg: 5, weak: 2, target: true },
  { id: 'acorn-volley', name: 'Acorn Volley', cost: 1, type: 'Attack', rarity: 'Common', art: 'acorn', dmg: 4, hits: 2, target: true },
  { id: 'sap-dart', name: 'Sap Dart', cost: 0, type: 'Attack', rarity: 'Common', art: 'dart', poison: 4, target: true },
  { id: 'vine-whip', name: 'Vine Whip', cost: 2, type: 'Attack', rarity: 'Common', art: 'lash', dmg: 13, target: true },
  { id: 'spore-burst', name: 'Spore Burst', cost: 1, type: 'Attack', rarity: 'Common', art: 'spore', dmg: 5, poison: 2, all: true },
  { id: 'sprout-jab', name: 'Sprout Jab', cost: 0, type: 'Attack', rarity: 'Common', art: 'sprout', dmg: 3, growth: true, target: true },
  { id: 'hedge-slam', name: 'Hedge Slam', cost: 2, type: 'Attack', rarity: 'Common', art: 'bark', dmg: 10, block: 6, target: true },
  // --- common skills ----------------------------------------------------------
  { id: 'leaf-veil', name: 'Leaf Veil', cost: 1, type: 'Skill', rarity: 'Common', art: 'leaf', block: 7, draw: 1 },
  { id: 'photosynthesize', name: 'Photosynthesize', cost: 0, type: 'Skill', rarity: 'Common', art: 'sun', energy: 1, growth: true, exhaust: true },
  { id: 'moss-mend', name: 'Moss Mend', cost: 1, type: 'Skill', rarity: 'Common', art: 'moss', heal: 6, exhaust: true },
  { id: 'canopy-shade', name: 'Canopy Shade', cost: 2, type: 'Skill', rarity: 'Common', art: 'canopy', block: 14 },
  { id: 'pollinate', name: 'Pollinate', cost: 1, type: 'Skill', rarity: 'Common', art: 'flower', draw: 2, growth: true },
  { id: 'thistle-armor', name: 'Thistle Armor', cost: 1, type: 'Skill', rarity: 'Common', art: 'thistle', block: 6, thornArmor: 3 },
  { id: 'graft', name: 'Graft', cost: 1, type: 'Skill', rarity: 'Common', art: 'graft', thorn: 6, target: true },
  // --- uncommon ---------------------------------------------------------------
  { id: 'bramble-cage', name: 'Bramble Cage', cost: 2, type: 'Attack', rarity: 'Uncommon', art: 'cage', dmg: 8, thorn: 6, vuln: 1, target: true },
  { id: 'wildfire-bloom', name: 'Wildfire Bloom', cost: 2, type: 'Attack', rarity: 'Uncommon', art: 'bloom', dmg: 11, all: true },
  { id: 'overgrowth', name: 'Overgrowth', cost: 1, type: 'Skill', rarity: 'Uncommon', art: 'sprout', block: 5, growth: true, growthBlock: true },
  { id: 'heartwood-rite', name: 'Heartwood Rite', cost: 2, type: 'Power', rarity: 'Uncommon', art: 'heart', power: 'heartwood', note: 'Thorn bursts deal +2 and never fade.' },
  { id: 'covenant-seed', name: 'Covenant Seed', cost: 1, type: 'Power', rarity: 'Uncommon', art: 'seed', power: 'covenant', note: 'At turn start, plant 2 Thorn on a random enemy.' },
  { id: 'deep-roots', name: 'Deep Roots', cost: 2, type: 'Power', rarity: 'Uncommon', art: 'root', power: 'roots', note: 'Gain 4 Block at the start of each turn.' },
  { id: 'thorn-harvest', name: 'Thorn Harvest', cost: 1, type: 'Attack', rarity: 'Uncommon', art: 'harvest', harvest: true, target: true, note: 'Deal damage equal to twice its Thorn. Remove that Thorn.' },
  // --- rare -------------------------------------------------------------------
  { id: 'worldtree-wrath', name: 'Worldtree Wrath', cost: 3, type: 'Attack', rarity: 'Rare', art: 'tree', dmg: 16, thorn: 5, all: true },
  { id: 'elder-bloom', name: 'Elder Bloom', cost: 2, type: 'Skill', rarity: 'Rare', art: 'bloom', heal: 10, draw: 2, exhaust: true },
  { id: 'crown-of-thorns', name: 'Crown of Thorns', cost: 3, type: 'Power', rarity: 'Rare', art: 'crown', power: 'crown', note: 'Whenever you are attacked, plant 3 Thorn on the attacker.' },
  { id: 'verdant-surge', name: 'Verdant Surge', cost: 2, type: 'Attack', rarity: 'Rare', art: 'surge', dmg: 9, growth: true, energy: 1, draw: 1, target: true }
];
var CARD_BY_ID = {};
CARDS.forEach(function (c) { CARD_BY_ID[c.id] = c; });

var uidCounter = 1;
function makeCardInstance(id, upgraded) {
  return { uid: uidCounter++, id: id, up: !!upgraded };
}
function starterDeck() {
  var ids = ['briar-strike', 'briar-strike', 'briar-strike', 'briar-strike',
             'bark-guard', 'bark-guard', 'bark-guard', 'bark-guard',
             'seed-spark', 'seed-spark'];
  return ids.map(function (id) { return makeCardInstance(id); });
}

// Effective numbers for a card instance: upgrades scale the payload by ~45%.
function cardDef(inst) {
  var base = CARD_BY_ID[inst.id];
  if (!inst.up) return base;
  var d = {};
  for (var k in base) d[k] = base[k];
  ['dmg', 'block', 'thorn', 'poison', 'heal', 'thornArmor'].forEach(function (f) {
    if (d[f]) d[f] = d[f] + Math.max(2, Math.round(d[f] * 0.45));
  });
  if (d.weak) d.weak += 1;
  if (d.vuln) d.vuln += 1;
  return d;
}
function cardName(inst) { return CARD_BY_ID[inst.id].name + (inst.up ? '+' : ''); }

// Human-readable rules text, generated from the numbers so upgrades stay true.
function cardTextLines(inst) {
  var d = cardDef(inst), lines = [];
  if (d.harvest) lines.push(d.note);
  if (d.dmg) lines.push('Deal ' + d.dmg + (d.hits ? ' x' + d.hits : '') + ' damage' + (d.all ? ' to ALL enemies.' : '.'));
  if (d.thorn) lines.push('Plant ' + d.thorn + ' Thorn' + (d.all ? ' on ALL enemies.' : '.'));
  if (d.poison) lines.push('Apply ' + d.poison + ' Poison' + (d.all ? ' to ALL.' : '.'));
  if (d.vuln) lines.push('Apply ' + d.vuln + ' Vulnerable.');
  if (d.weak) lines.push('Apply ' + d.weak + ' Weak.');
  if (d.block) lines.push('Gain ' + d.block + ' Block.');
  if (d.thornArmor) lines.push('Gain ' + d.thornArmor + ' Thorn Armor.');
  if (d.heal) lines.push('Heal ' + d.heal + ' HP.');
  if (d.draw && d.energy) lines.push('Draw ' + d.draw + ', +' + d.energy + ' Energy.');
  else if (d.draw) lines.push('Draw ' + d.draw + ' card' + (d.draw > 1 ? 's.' : '.'));
  else if (d.energy) lines.push('Gain ' + d.energy + ' Energy.');
  if (d.growth) lines.push('Growth +3 ' + (d.growthBlock ? 'Block' : 'dmg') + '/link.');
  if (d.note && !d.harvest) lines.push(d.note);
  if (d.exhaust) lines.push('Exhaust.');
  return lines;
}
function rarityColor(rarity) {
  return { Starter: '#9ca3af', Common: '#d6d3c4', Uncommon: '#38bdf8', Rare: '#f5c542' }[rarity] || '#fff';
}
function typeColor(type) {
  return { Attack: '#b91c1c', Skill: '#166534', Power: '#6d28d9' }[type] || '#374151';
}
// Weighted reward pool: commons often, rares as a treat, starters never.
function rollRewardCardIds(count, excludeIds) {
  var pool = [];
  CARDS.forEach(function (c) {
    if (c.rarity === 'Starter') return;
    var weight = c.rarity === 'Rare' ? 2 : (c.rarity === 'Uncommon' ? 5 : 10);
    for (var i = 0; i < weight; i++) pool.push(c.id);
  });
  var out = [], guard = 0;
  while (out.length < count && guard++ < 200) {
    var id = randPick(pool);
    if (out.indexOf(id) === -1 && (!excludeIds || excludeIds.indexOf(id) === -1)) out.push(id);
  }
  return out;
}
