// 9-main-loop-input.js — input, the frame loop, screenshot staging (?shot=),
// and the exposed state the playtest script reads.
'use strict';

function fitCanvas() {
  var scale = Math.min(innerWidth / W, innerHeight / H);
  cv.style.width = Math.floor(W * scale) + 'px';
  cv.style.height = Math.floor(H * scale) + 'px';
}
addEventListener('resize', fitCanvas);
fitCanvas();

function canvasPoint(event) {
  var rect = cv.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * W / rect.width,
    y: (event.clientY - rect.top) * H / rect.height
  };
}
cv.addEventListener('mousemove', function (event) { mouse = canvasPoint(event); });
cv.addEventListener('click', function (event) {
  mouse = canvasPoint(event);
  for (var i = hitboxes.length - 1; i >= 0; i--) {
    var hit = hitboxes[i];
    if (mouse.x >= hit.x && mouse.x <= hit.x + hit.w && mouse.y >= hit.y && mouse.y <= hit.y + hit.h) {
      handleAction(hit.action, hit.data);
      return;
    }
  }
  if (G.screen === 'battle' && G.selected >= 0) G.selected = -1;
});

function handleAction(action, data) {
  if (action === 'startRun') { newRun(); G.screen = 'map'; }
  else if (action === 'node') travelToNode(data);
  else if (action === 'card') chooseCard(data);
  else if (action === 'enemy') {
    if (G.selected >= 0) playCard(G.selected, data);
  }
  else if (action === 'endTurn') endTurn();
  else if (action === 'rewardCard') claimRewardCard(data);
  else if (action === 'rewardSkip') claimRewardCard(-1);
  else if (action === 'shopCard') buyShopCard(data);
  else if (action === 'shopRelic') buyShopRelic();
  else if (action === 'shopRemoveMode') G.pickMode = 'remove';
  else if (action === 'removeCard') removeDeckCard(data);
  else if (action === 'restHeal') restHeal();
  else if (action === 'restUpgradeMode') G.pickMode = 'upgrade';
  else if (action === 'upgradeCard') restUpgrade(data);
  else if (action === 'pickBack') G.pickMode = null;
  else if (action === 'eventChoice') chooseEvent(data);
  else if (action === 'toMap') { G.pickMode = null; G.screen = 'map'; }
}
function chooseCard(index) {
  if (G.phase !== 'player') return;
  var inst = G.hand[index];
  if (!inst) return;
  var d = cardDef(inst);
  if (d.cost > G.energy) { setBanner('Not enough Energy for ' + d.name, 0.9); return; }
  if (d.target && !d.all) {
    if (livingEnemies().length === 1) playCard(index, G.enemies.indexOf(livingEnemies()[0]));
    else G.selected = G.selected === index ? -1 : index;
  } else {
    playCard(index, -1);
  }
}

addEventListener('keydown', function (event) {
  var key = event.key.toLowerCase();
  if (key === ' ' || key === 'e') {
    if (G.screen === 'battle') { event.preventDefault(); endTurn(); }
  } else if (key === 'enter') {
    if (G.screen === 'title' || G.screen === 'victory' || G.screen === 'gameover') handleAction('startRun');
  } else if (key === 'r') {
    if (G.screen === 'victory' || G.screen === 'gameover') handleAction('startRun');
  } else if (key === 'escape') {
    G.selected = -1; G.pickMode = null;
  } else if (['1', '2', '3', '4', '5', '6', '7', '8', '9'].indexOf(key) !== -1) {
    if (G.screen === 'battle') chooseCard(Number(key) - 1);
  }
});

// ---- screenshot staging: rich, honest states built from real game data -------
function stageRichRun() {
  newRun();
  G.floor = 6; G.gold = 187; G.hp = 58;
  ['bark-plate', 'dawn-petal', 'briar-charm'].forEach(function (id) { if (!hasRelic(id)) G.relics.push(id); });
  ['thorn-lash', 'bramble-cage', 'pollinate', 'overgrowth', 'wildfire-bloom', 'covenant-seed'].forEach(function (id) {
    G.deck.push(makeCardInstance(id));
  });
}
function stageShot(kind) {
  if (kind === 'title') { newRun(); G.screen = 'title'; return; }
  stageRichRun();
  if (kind === 'map') {
    // Walk a real path to row 4, preferring one that offers two next rooms.
    var bestPath = null;
    (function walk(node, path) {
      if (node.row === 4) {
        if (!bestPath || (node.next.length > 1 && bestPath[4].next.length <= 1)) bestPath = path.slice();
        return;
      }
      node.next.forEach(function (col) { walk(G.map.rows[node.row + 1][col], path.concat(G.map.rows[node.row + 1][col])); });
    })(G.map.rows[0][1], [G.map.rows[0][1]]);
    bestPath.forEach(function (node) { node.visited = true; G.pathTaken.push(node); });
    G.currentNode = bestPath[bestPath.length - 1];
    G.floor = 5;
    G.screen = 'map';
    return;
  }
  if (kind === 'shop') { openShop(); return; }
  if (kind === 'rest') { G.hp = 41; openRest(); return; }
  if (kind === 'event') { openEvent(); return; }
  if (kind === 'reward') {
    G.screen = 'reward';
    G.rewardGold = 64;
    G.rewardRelic = 'elder-sap';
    if (!hasRelic('elder-sap')) G.relics.push('elder-sap');
    G.rewardCards = ['worldtree-wrath', 'crown-of-thorns', 'bramble-cage'].map(function (id, i) {
      return makeCardInstance(id, i === 2);
    });
    return;
  }
  // battle staging: cover shot (play) and the boss variant
  G.screen = 'battle';
  G.battleKind = kind === 'boss' ? 'boss' : 'battle';
  var kinds = kind === 'boss' ? ['heartrot-titan', 'mire-witch'] : ['rot-stag', 'mire-witch', 'bramble-imp'];
  G.enemies = kinds.map(function (k) { var e = spawnEnemy(k, 6); rollIntent(e); return e; });
  if (kind === 'boss') {
    G.enemies[0].hp = 132; G.enemies[0].thorn = 7; G.enemies[0].vuln = 1;
    G.enemies[1].hp = 31; G.enemies[1].thorn = 4; G.enemies[1].poison = 3;
    G.floor = 11; G.hp = 44;
  } else {
    G.enemies[0].hp = 38; G.enemies[0].thorn = 6; G.enemies[0].vuln = 1;
    G.enemies[1].hp = 29; G.enemies[1].thorn = 4; G.enemies[1].poison = 3;
    G.enemies[2].hp = 17; G.enemies[2].thorn = 3; G.enemies[2].weak = 1;
  }
  var slots = enemySlots();
  G.enemies.forEach(function (e, i) { e.x = slots[i]; });
  G.hand = ['thorn-lash', 'overgrowth', 'verdant-surge', 'bark-guard', 'bramble-cage'].map(function (id, i) {
    return makeCardInstance(id, i === 0);
  });
  G.drawPile = G.deck.slice(0, 9);
  G.discardPile = G.deck.slice(9, 13);
  G.exhaustPile = [];
  G.energy = 3; G.maxEnergy = 3; G.block = 9; G.thornArmor = 3;
  G.chain = 2; G.lastWasGrowth = true;
  G.powers = { covenant: true };
  G.turn = kind === 'boss' ? 4 : 3;
  G.phase = 'player'; G.selected = -1;
  G.banner = ''; G.bannerUntil = 0;
}

// ---- frame loop -----------------------------------------------------------------
newRun();
var shotKind = urlParams.get('shot');
if (shotKind) stageShot(shotKind);

var lastTimestamp = performance.now();
function frame(now) {
  var dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  frameTime += dt;
  G.floaters = G.floaters.filter(function (f) { f.y -= 44 * dt; f.life -= dt; return f.life > 0; });
  G.particles = G.particles.filter(function (p) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt;
    return p.life > 0;
  });
  G.enemies.forEach(function (e) {
    if (e.flash > 0) e.flash -= dt;
    if (e.lunge > 0) e.lunge -= dt;
  });
  if (G.shake > 0) G.shake -= dt;

  hitboxes = [];
  ctx.save();
  if (G.shake > 0) ctx.translate((Math.random() - 0.5) * 12 * G.shake * 3, (Math.random() - 0.5) * 8 * G.shake * 3);
  if (G.screen === 'title') drawTitle();
  else if (G.screen === 'map') { drawMap(); drawTopBar(); }
  else if (G.screen === 'battle') { drawBattle(); drawTopBar(); }
  else if (G.screen === 'reward') { drawReward(); drawTopBar(); }
  else if (G.screen === 'shop') { drawShop(); drawTopBar(); }
  else if (G.screen === 'rest') { drawRest(); drawTopBar(); }
  else if (G.screen === 'event') { drawEvent(); drawTopBar(); }
  else if (G.screen === 'victory') drawEnding(true);
  else if (G.screen === 'gameover') drawEnding(false);
  ctx.restore();

  window.__gameState = {
    screen: G.screen, hp: G.hp, maxHp: G.maxHp, gold: G.gold, floor: G.floor,
    energy: G.energy, maxEnergy: G.maxEnergy, block: G.block, chain: G.chain,
    turn: G.turn, phase: G.phase, selected: G.selected,
    deck: G.deck.length, draw: G.drawPile.length, discard: G.discardPile.length,
    hand: G.hand.map(function (c) { return cardName(c); }),
    handRects: G.handRects || [], endTurnRect: G.endTurnRect || null,
    startRect: G.startRect || null, mapNodes: G.mapNodeRects || [],
    rewardRects: G.rewardRects || [],
    enemies: G.enemies.map(function (e) {
      return { name: e.name, hp: e.hp, maxHp: e.maxHp, thorn: e.thorn, intent: intentLabel(e), x: e.x || 0, dead: e.dead };
    }),
    relics: G.relics.slice(), kills: G.kills, score: G.score
  };
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if (shotKind) setTimeout(function () { window.__shotReady = true; }, 350);
