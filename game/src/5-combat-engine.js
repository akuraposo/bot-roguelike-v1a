// 5-combat-engine.js — turn-based combat: energy, hand, block, intents,
// Thorn bursts that spread on death, and the Growth chain counter.
'use strict';

function startBattle(nodeType) {
  G.battleKind = nodeType;
  G.screen = 'battle';
  G.enemies = rollEncounter(G.floor, nodeType).map(function (kind) {
    var e = spawnEnemy(kind, G.floor);
    rollIntent(e);
    return e;
  });
  G.drawPile = shuffleInPlace(G.deck.slice());
  G.discardPile = []; G.exhaustPile = []; G.hand = [];
  G.block = hasRelic('bark-plate') ? 8 : 0;
  G.thornArmor = 0; G.strength = hasRelic('elder-sap') ? 1 : 0;
  G.playerWeak = 0; G.playerVuln = 0;
  G.chain = 0; G.lastWasGrowth = false;
  G.powers = {}; G.turn = 1; G.phase = 'player'; G.selected = -1;
  G.maxEnergy = 3;
  beginPlayerTurn(true);
  setBanner(nodeType === 'boss' ? 'THE HEARTROT TITAN' : nodeType === 'elite' ? 'ELITE — ' + G.enemies[0].name : G.enemies.map(function (e) { return e.name; }).join(' & '), 1.8);
}

function drawCards(count) {
  for (var i = 0; i < count; i++) {
    if (G.hand.length >= 10) return;
    if (G.drawPile.length === 0) {
      if (G.discardPile.length === 0) return;
      G.drawPile = shuffleInPlace(G.discardPile);
      G.discardPile = [];
      spawnFloater(640, 430, 'Reshuffled discard', PAL.mint, 20);
    }
    G.hand.push(G.drawPile.pop());
  }
}

function beginPlayerTurn(firstTurn) {
  G.phase = 'player';
  G.energy = G.maxEnergy + (firstTurn && hasRelic('dawn-petal') ? 1 : 0);
  G.block = firstTurn ? G.block : 0;
  if (G.powers.roots) G.block += 4;
  G.chain = 0; G.lastWasGrowth = false; G.selected = -1;
  if (G.powers.covenant) {
    var alive = livingEnemies();
    if (alive.length) plantThorn(randPick(alive), 2);
  }
  drawCards(5 + (firstTurn && hasRelic('swift-seed') ? 1 : 0));
}

function livingEnemies() { return G.enemies.filter(function (e) { return !e.dead; }); }

function plantThorn(enemy, amount) {
  if (enemy.dead || amount <= 0) return;
  enemy.thorn += amount;
  spawnFloater(enemy.x || 880, 210, '🌿 Thorn +' + amount, '#4ade80', 24);
  spawnBurst(enemy.x || 880, 300, '#22c55e', 10, 140);
}

function damageEnemy(enemy, amount, sourceLabel) {
  if (enemy.dead || amount <= 0) return;
  var remaining = amount;
  if (enemy.block > 0) {
    var absorbed = Math.min(enemy.block, remaining);
    enemy.block -= absorbed; remaining -= absorbed;
    if (absorbed > 0) spawnFloater(enemy.x || 880, 250, 'Blocked ' + absorbed, '#93c5fd', 20);
  }
  enemy.hp -= remaining;
  enemy.flash = 0.22;
  if (remaining > 0) spawnFloater(enemy.x || 880, 285, '-' + remaining, sourceLabel === 'thorn' ? '#4ade80' : '#fca5a5', 34);
  spawnBurst(enemy.x || 880, 320, sourceLabel === 'thorn' ? '#22c55e' : '#ef4444', 12, 210);
  if (enemy.hp <= 0 && !enemy.dead) killEnemy(enemy);
}

function killEnemy(enemy) {
  enemy.dead = true; enemy.hp = 0; G.kills++;
  spawnFloater(enemy.x || 880, 240, 'SLAIN', PAL.gold, 36);
  spawnBurst(enemy.x || 880, 320, PAL.gold, 34, 300);
  // Signature rule: a dying host seeds its Thorn into the survivors.
  if (enemy.thorn > 0) {
    var spread = Math.ceil(enemy.thorn / 2);
    livingEnemies().forEach(function (other) {
      other.thorn += spread;
      spawnFloater(other.x || 880, 195, 'Thorn spreads +' + spread, '#4ade80', 22);
    });
    enemy.thorn = 0;
  }
  checkBattleEnd();
}

function damagePlayer(amount, attacker) {
  if (amount <= 0 || G.screen !== 'battle') return;
  var remaining = amount;
  if (G.block > 0) {
    var absorbed = Math.min(G.block, remaining);
    G.block -= absorbed; remaining -= absorbed;
    spawnFloater(185, 300, 'Blocked ' + absorbed, '#93c5fd', 21);
  }
  if (remaining > 0) {
    G.hp -= remaining;
    G.shake = 0.35;
    spawnFloater(185, 270, '-' + remaining, '#f87171', 36);
    spawnBurst(185, 340, '#ef4444', 14, 220);
  }
  if (attacker && !attacker.dead) {
    if (G.thornArmor > 0) { plantThorn(attacker, G.thornArmor); }
    if (G.powers.crown) plantThorn(attacker, 3);
    if (hasRelic('briar-charm')) plantThorn(attacker, 1);
  }
  if (G.hp <= 0) {
    G.hp = 0; G.score = computeScore();
    G.screen = 'gameover';
  }
}

// Play hand[handIndex]; targetIndex required only for targeted cards.
function playCard(handIndex, targetIndex) {
  if (G.phase !== 'player' || G.screen !== 'battle') return false;
  var inst = G.hand[handIndex];
  if (!inst) return false;
  var d = cardDef(inst);
  if (d.cost > G.energy) { setBanner('Not enough Energy', 0.9); return false; }
  var targets = [];
  if (d.all) targets = livingEnemies();
  else if (d.target) {
    var t = G.enemies[targetIndex];
    if (!t || t.dead) return false;
    targets = [t];
  }
  G.energy -= d.cost;
  G.hand.splice(handIndex, 1);
  G.selected = -1;
  G.cardsPlayed++;

  // Growth chain: consecutive Growth cards each grow by the chain length.
  var chainBonus = 0;
  if (d.growth) {
    G.chain = G.lastWasGrowth ? G.chain + 1 : 1;
    chainBonus = (G.chain - 1) * 3;
    if (G.chain > 1) setBanner('GROWTH CHAIN x' + G.chain + '  (+' + chainBonus + ')', 1.1);
  } else {
    G.chain = 0;
  }
  G.lastWasGrowth = !!d.growth;

  if (d.power) {
    G.powers[d.power] = true;
    spawnFloater(185, 240, d.name + ' takes root', PAL.violet, 25);
    spawnBurst(185, 330, PAL.violet, 22, 200);
  }
  targets.forEach(function (enemy) {
    if (d.harvest) {
      var harvested = enemy.thorn * 2;
      enemy.thorn = 0;
      damageEnemy(enemy, Math.max(4, harvested), 'harvest');
    }
    if (d.dmg) {
      var hits = d.hits || 1;
      for (var h = 0; h < hits; h++) {
        var dmg = d.dmg + G.strength + (d.growth && !d.growthBlock ? chainBonus : 0);
        if (G.playerWeak > 0) dmg = Math.floor(dmg * 0.75);
        if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
        damageEnemy(enemy, Math.max(0, dmg), 'attack');
        if (enemy.dead) break;
      }
    }
    if (!enemy.dead) {
      if (d.thorn) plantThorn(enemy, d.thorn);
      if (d.poison) { enemy.poison += d.poison; spawnFloater(enemy.x || 880, 225, 'Poison +' + d.poison, '#a3e635', 22); }
      if (d.vuln) enemy.vuln += d.vuln;
      if (d.weak) enemy.weak += d.weak;
    }
  });
  if (d.block) {
    var gained = d.block + (d.growthBlock ? chainBonus : 0);
    G.block += gained;
    spawnFloater(185, 315, '+' + gained + ' Block', '#93c5fd', 25);
  }
  if (d.thornArmor) G.thornArmor += d.thornArmor;
  if (d.heal) {
    G.hp = Math.min(G.maxHp, G.hp + d.heal);
    spawnFloater(185, 250, '+' + d.heal + ' HP', '#4ade80', 27);
  }
  if (d.energy) { G.energy += d.energy; spawnFloater(105, 520, '+' + d.energy + ' Energy', PAL.gold, 24); }
  if (d.draw) drawCards(d.draw);

  if (d.type === 'Power' || d.exhaust) G.exhaustPile.push(inst);
  else G.discardPile.push(inst);
  checkBattleEnd();
  return true;
}

function endTurn() {
  if (G.phase !== 'player' || G.screen !== 'battle') return;
  G.phase = 'enemy';
  G.selected = -1;
  // Unplayed cards are discarded; the chain withers overnight.
  while (G.hand.length) G.discardPile.push(G.hand.pop());
  G.chain = 0; G.lastWasGrowth = false;
  setBanner('The rot stirs…', 0.9);
  var steps = [];
  livingEnemies().forEach(function (enemy) { steps.push(function () { thornAndPoisonTick(enemy); }); });
  livingEnemies().forEach(function (enemy) { steps.push(function () { enemyActs(enemy); }); });
  steps.push(function () {
    if (G.screen !== 'battle') return;
    livingEnemies().forEach(function (e) {
      e.block = 0;
      if (e.vuln > 0) e.vuln--;
      if (e.weak > 0) e.weak--;
      rollIntent(e);
    });
    if (G.playerWeak > 0) G.playerWeak--;
    if (G.playerVuln > 0) G.playerVuln--;
    G.turn++;
    beginPlayerTurn(false);
    setBanner('Turn ' + G.turn + ' — your move', 0.9);
  });
  runSteps(steps, 520);
}
function runSteps(steps, delay) {
  if (!steps.length) return;
  setTimeout(function () {
    if (G.screen !== 'battle' && G.screen !== 'gameover') return;
    var step = steps.shift();
    step();
    if (G.screen === 'battle') runSteps(steps, delay);
  }, delay);
}

// Thorn bursts at the start of the enemy turn, then fades by one
// (Heartwood Rite makes bursts stronger and permanent).
function thornAndPoisonTick(enemy) {
  if (enemy.dead) return;
  if (enemy.thorn > 0) {
    var burst = enemy.thorn + (G.powers.heartwood ? 2 : 0);
    spawnFloater(enemy.x || 880, 180, '🌿 THORN BURST ' + burst, '#4ade80', 27);
    damageEnemy(enemy, burst, 'thorn');
    if (!G.powers.heartwood && !enemy.dead) enemy.thorn = Math.max(0, enemy.thorn - 1);
  }
  if (!enemy.dead && enemy.poison > 0) {
    damageEnemy(enemy, enemy.poison, 'poison');
    if (!enemy.dead) enemy.poison = Math.max(0, enemy.poison - 1);
  }
}

function enemyActs(enemy) {
  if (enemy.dead || G.screen !== 'battle') return;
  var m = enemy.intent;
  enemy.lunge = 0.35;
  if (m.t === 'atk') {
    var hits = m.hits || 1;
    for (var i = 0; i < hits; i++) {
      var dmg = Math.max(0, m.v + enemy.strength);
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (G.playerVuln > 0) dmg = Math.floor(dmg * 1.5);
      damagePlayer(dmg, enemy);
      if (G.screen !== 'battle') return;
    }
  } else if (m.t === 'block') {
    enemy.block += m.v;
    spawnFloater(enemy.x || 880, 250, '+' + m.v + ' Block', '#93c5fd', 24);
  } else if (m.t === 'buff') {
    enemy.strength += m.v;
    spawnFloater(enemy.x || 880, 240, 'Strength +' + m.v, '#fbbf24', 24);
    spawnBurst(enemy.x || 880, 320, '#f59e0b', 14, 180);
  } else if (m.t === 'hex') {
    if (m.kind === 'weak') { G.playerWeak += m.v; spawnFloater(185, 240, 'You are Weak ' + m.v, PAL.violet, 24); }
    else { G.playerVuln += m.v; spawnFloater(185, 240, 'You are Vulnerable ' + m.v, PAL.violet, 24); }
    spawnBurst(185, 330, PAL.violet, 16, 180);
  }
}

function checkBattleEnd() {
  if (G.screen !== 'battle') return;
  if (livingEnemies().length > 0) return;
  if (G.battleKind === 'boss') {
    G.gold += 150;
    G.score = computeScore() + 1000;
    G.screen = 'victory';
    return;
  }
  // Victory spoils are rolled in module 6.
  rollBattleRewards();
  G.screen = 'reward';
}
