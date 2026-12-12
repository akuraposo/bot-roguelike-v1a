// 4-run-map.js — one climb up the World-Tree: ten branching rows of rooms
// (battle / elite / rest / shop / event) crowned by the Heartrot Titan.
'use strict';

var MAP_ROWS = 10;
var NODE_META = {
  battle: { icon: '⚔', label: 'Battle', color: '#dc2626' },
  elite: { icon: '☠', label: 'Elite', color: '#7c3aed' },
  rest: { icon: '✿', label: 'Rest', color: '#16a34a' },
  shop: { icon: '◉', label: 'Shop', color: '#d97706' },
  event: { icon: '?', label: 'Event', color: '#0891b2' },
  boss: { icon: '♛', label: 'BOSS', color: '#991b1b' }
};

function nodePosition(row, col, colsInRow) {
  // Rows climb the trunk; columns fan across the canopy width.
  var y = 660 - row * 48;
  var spread = 520;
  var x = colsInRow === 1 ? 640 : 640 - spread / 2 + (spread / (colsInRow - 1)) * col;
  return { x: x, y: y };
}

function generateMap() {
  var rows = [];
  for (var row = 0; row < MAP_ROWS; row++) {
    var cols = row === 0 ? 3 : randInt(3, 4);
    var nodes = [];
    for (var col = 0; col < cols; col++) {
      var type = 'battle';
      if (row === 0) type = 'battle';
      else if (row === MAP_ROWS - 1) type = col === 1 ? 'rest' : 'battle'; // a breath before the crown
      else {
        var roll = rng();
        if (roll < 0.52) type = 'battle';
        else if (roll < 0.64) type = row >= 3 ? 'elite' : 'battle';
        else if (roll < 0.76) type = 'event';
        else if (roll < 0.88) type = 'shop';
        else type = 'rest';
      }
      var pos = nodePosition(row, col, cols);
      nodes.push({
        row: row, col: col, type: type,
        x: pos.x + randInt(-16, 16), y: pos.y + randInt(-6, 6),
        next: [], visited: false
      });
    }
    rows.push(nodes);
  }
  // Guarantee the climb always offers a shop and a rest in the middle rows.
  rows[4][randInt(0, rows[4].length - 1)].type = 'shop';
  rows[6][randInt(0, rows[6].length - 1)].type = 'rest';
  rows[7][randInt(0, rows[7].length - 1)].type = 'elite';
  // Edges: each node reaches the nearest one or two nodes above it.
  for (var r = 0; r < MAP_ROWS - 1; r++) {
    rows[r].forEach(function (node) {
      var above = rows[r + 1].slice().sort(function (a, b) {
        return Math.abs(a.x - node.x) - Math.abs(b.x - node.x);
      });
      node.next.push(above[0].col);
      if (above[1] && rng() < 0.55) node.next.push(above[1].col);
    });
    // No orphan above: every upper node gets at least one parent path.
    rows[r + 1].forEach(function (upper) {
      var hasParent = rows[r].some(function (n) { return n.next.indexOf(upper.col) !== -1; });
      if (!hasParent) {
        var nearest = rows[r].slice().sort(function (a, b) {
          return Math.abs(a.x - upper.x) - Math.abs(b.x - upper.x);
        })[0];
        nearest.next.push(upper.col);
      }
    });
  }
  var bossPos = nodePosition(MAP_ROWS, 0, 1);
  var boss = { row: MAP_ROWS, col: 0, type: 'boss', x: bossPos.x, y: bossPos.y - 6, next: [], visited: false };
  rows[MAP_ROWS - 1].forEach(function (n) { n.next = [0]; });
  return { rows: rows, boss: boss };
}

function availableNodes() {
  if (!G.map) return [];
  if (G.currentNode === null) return G.map.rows[0].slice();
  var cur = G.currentNode;
  if (cur.row >= MAP_ROWS - 1) return [G.map.boss];
  return cur.next.map(function (col) { return G.map.rows[cur.row + 1][col]; });
}

function newRun() {
  rng = makeRng(hashSeedText(SEED_TEXT)); // re-seed: restart replays the same tree
  G = {
    screen: 'title',
    hp: 72, maxHp: 72, gold: 99, floor: 0,
    deck: starterDeck(), relics: ['acorn-heart'],
    map: generateMap(), currentNode: null, pathTaken: [],
    // battle state
    enemies: [], hand: [], drawPile: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: 0, thornArmor: 0, strength: 0,
    playerWeak: 0, playerVuln: 0, chain: 0, lastWasGrowth: false,
    powers: {}, turn: 1, phase: 'player', selected: -1, battleKind: 'battle',
    // reward / shop / rest / event payloads
    rewardCards: [], rewardGold: 0, rewardRelic: null,
    shopCards: [], shopRelic: null, shopRemoved: false, pickMode: null,
    eventData: null, eventResult: '',
    floaters: [], particles: [], banner: '', bannerUntil: 0,
    shake: 0, kills: 0, cardsPlayed: 0, score: 0, message: ''
  };
  return G;
}
function hasRelic(id) { return G.relics.indexOf(id) !== -1; }
function computeScore() {
  return G.floor * 120 + G.kills * 45 + G.gold * 2 + G.hp * 5 + G.relics.length * 80 + G.deck.length * 10;
}
