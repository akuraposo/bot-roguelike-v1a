// 3-enemy-bestiary.js — the rot-kin of the World-Tree. Every enemy telegraphs
// its next move as an intent (attack / block / buff / hex) so the player can
// plan block, Thorn and Growth chains around it.
'use strict';

// moves cycle in order; 'atk' may carry hits. scale = drawn body size.
var ENEMIES = {
  'bramble-imp': { name: 'Bramble Imp', hp: [24, 30], scale: 0.78, gold: [10, 16],
    moves: [{ t: 'atk', v: 6 }, { t: 'atk', v: 4, hits: 2 }, { t: 'buff', v: 2 }] },
  'spore-hound': { name: 'Spore Hound', hp: [30, 38], scale: 0.85, gold: [12, 18],
    moves: [{ t: 'atk', v: 8 }, { t: 'hex', kind: 'weak', v: 1 }, { t: 'atk', v: 11 }] },
  'root-crawler': { name: 'Root Crawler', hp: [36, 44], scale: 0.9, gold: [12, 20],
    moves: [{ t: 'block', v: 10 }, { t: 'atk', v: 9 }, { t: 'atk', v: 7, hits: 2 }] },
  'thorn-sprite': { name: 'Thorn Sprite', hp: [22, 28], scale: 0.72, gold: [14, 22],
    moves: [{ t: 'hex', kind: 'vuln', v: 1 }, { t: 'atk', v: 7 }, { t: 'buff', v: 3 }] },
  'rot-stag': { name: 'Rot Stag', hp: [46, 56], scale: 1.05, gold: [18, 28],
    moves: [{ t: 'atk', v: 12 }, { t: 'block', v: 12 }, { t: 'atk', v: 8, hits: 2 }, { t: 'buff', v: 2 }] },
  'mire-witch': { name: 'Mire Witch', hp: [40, 48], scale: 0.95, gold: [20, 30],
    moves: [{ t: 'hex', kind: 'weak', v: 2 }, { t: 'atk', v: 10 }, { t: 'hex', kind: 'vuln', v: 2 }, { t: 'atk', v: 14 }] },
  'bark-golem': { name: 'Bark Golem', hp: [58, 70], scale: 1.12, gold: [20, 32],
    moves: [{ t: 'block', v: 16 }, { t: 'atk', v: 15 }, { t: 'block', v: 10 }, { t: 'atk', v: 18 }] },
  'widow-moth': { name: 'Widow Moth', hp: [44, 52], scale: 0.98, gold: [24, 36],
    moves: [{ t: 'atk', v: 5, hits: 3 }, { t: 'hex', kind: 'weak', v: 1 }, { t: 'atk', v: 13 }] },
  // elites guard the better relics
  'antler-knight': { name: 'Antler Knight', hp: [92, 104], scale: 1.2, gold: [45, 60], elite: true,
    moves: [{ t: 'atk', v: 14 }, { t: 'block', v: 18 }, { t: 'atk', v: 9, hits: 2 }, { t: 'buff', v: 3 }, { t: 'atk', v: 20 }] },
  'bog-mother': { name: 'Bog Mother', hp: [104, 118], scale: 1.22, gold: [50, 65], elite: true,
    moves: [{ t: 'hex', kind: 'vuln', v: 2 }, { t: 'atk', v: 16 }, { t: 'block', v: 20 }, { t: 'atk', v: 11, hits: 2 }] },
  // the heart of the rot, waiting at the crown
  'heartrot-titan': { name: 'Heartrot Titan', hp: [185, 185], scale: 1.24, gold: [150, 150], boss: true,
    moves: [{ t: 'atk', v: 16 }, { t: 'hex', kind: 'weak', v: 2 }, { t: 'atk', v: 10, hits: 2 },
            { t: 'block', v: 24 }, { t: 'buff', v: 3 }, { t: 'atk', v: 24 }] }
};

function spawnEnemy(kind, row) {
  var def = ENEMIES[kind];
  var hpBonus = Math.floor(row * 2.2);
  var hp = randInt(def.hp[0], def.hp[1]) + hpBonus;
  return {
    kind: kind, name: def.name, hp: hp, maxHp: hp, block: 0, strength: 0,
    thorn: 0, poison: 0, vuln: 0, weak: 0,
    moveIndex: randInt(0, def.moves.length - 1),
    intent: null, scale: def.scale, elite: !!def.elite, boss: !!def.boss,
    gold: randInt(def.gold[0], def.gold[1]), flash: 0, lunge: 0, dead: false
  };
}
function rollIntent(enemy) {
  var def = ENEMIES[enemy.kind];
  enemy.intent = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex++;
}
function intentLabel(enemy) {
  var m = enemy.intent;
  if (!m) return '';
  if (m.t === 'atk') {
    var per = Math.max(0, m.v + enemy.strength);
    if (enemy.weak > 0) per = Math.floor(per * 0.75);
    return 'ATK ' + per + (m.hits ? ' x' + m.hits : '');
  }
  if (m.t === 'block') return 'BLOCK ' + m.v;
  if (m.t === 'buff') return 'BUFF +' + m.v + ' STR';
  if (m.t === 'hex') return m.kind === 'weak' ? 'HEX: WEAK ' + m.v : 'HEX: VULN ' + m.v;
  return m.t.toUpperCase();
}
function intentColor(enemy) {
  var t = enemy.intent && enemy.intent.t;
  return { atk: '#dc2626', block: '#2563eb', buff: '#d97706', hex: '#7c3aed' }[t] || '#374151';
}

// Encounter tables by depth: gentle roots, hostile crown.
function rollEncounter(row, nodeType) {
  if (nodeType === 'boss') return ['heartrot-titan'];
  if (nodeType === 'elite') return [randPick(['antler-knight', 'bog-mother'])];
  if (row <= 1) return [randPick(['bramble-imp', 'spore-hound', 'thorn-sprite'])];
  if (row <= 3) {
    return randPick([
      ['bramble-imp', 'bramble-imp'], ['spore-hound', 'thorn-sprite'],
      ['root-crawler'], ['rot-stag'], ['mire-witch', 'bramble-imp']
    ]);
  }
  if (row <= 6) {
    return randPick([
      ['rot-stag', 'thorn-sprite'], ['mire-witch', 'spore-hound'],
      ['bark-golem'], ['widow-moth', 'bramble-imp'], ['rot-stag', 'rot-stag']
    ]);
  }
  return randPick([
    ['bark-golem', 'mire-witch'], ['widow-moth', 'widow-moth'],
    ['rot-stag', 'mire-witch', 'thorn-sprite'], ['bark-golem', 'spore-hound']
  ]);
}
