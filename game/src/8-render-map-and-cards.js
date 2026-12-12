// 8-render-map-and-cards.js — card faces with procedural art, the branching
// canopy map, reward / shop / rest / event screens, title and endings.
'use strict';

function drawCardArt(art, x, y, w, h) {
  var grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#14532d'); grad.addColorStop(1, '#071a12');
  rr(x, y, w, h, 8); ctx.fillStyle = grad; ctx.fill();
  ctx.save(); rr(x, y, w, h, 8); ctx.clip();
  circle(x + w * 0.8, y + h * 0.24, 13, 'rgba(253,246,227,0.9)');
  ellipse(x + w / 2, y + h * 1.02, w * 0.72, h * 0.34, '#0a2e1c');
  var cx = x + w / 2, cy = y + h * 0.56;
  ctx.lineCap = 'round';
  if (art === 'thorn' || art === 'lash' || art === 'thistle' || art === 'cage') {
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x + 14, y + h - 8);
    ctx.quadraticCurveTo(cx, y + 6, x + w - 16, y + h - 18); ctx.stroke();
    ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 4;
    for (var i = 0; i < 6; i++) {
      var t = i / 5, px = lerp(x + 20, x + w - 22, t), py = lerp(y + h - 14, y + h - 24, t) - Math.sin(t * 3.14) * h * 0.52;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 12, py - 20); ctx.stroke();
    }
    circle(cx, cy - 8, 15, '#f472b6'); circle(cx, cy - 8, 7, PAL.gold);
  } else if (art === 'bark' || art === 'canopy' || art === 'tree') {
    ctx.fillStyle = '#3b2a1a';
    ctx.beginPath(); ctx.moveTo(cx - 13, y + h); ctx.lineTo(cx - 7, cy - 26);
    ctx.lineTo(cx + 7, cy - 26); ctx.lineTo(cx + 13, y + h); ctx.closePath(); ctx.fill();
    ellipse(cx, cy - 42, w * 0.42, h * 0.34, '#166534');
    ellipse(cx - 22, cy - 26, w * 0.3, h * 0.24, '#22c55e');
    ellipse(cx + 24, cy - 28, w * 0.28, h * 0.22, '#15803d');
    if (art === 'bark') { panel(cx - 24, cy - 4, 48, 54, '#78716c', PAL.cream, 16); text('🛡', cx, cy + 24, 30, '#fff', 'center', '400'); }
  } else if (art === 'seed' || art === 'sprout' || art === 'graft') {
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, y + h - 6);
    ctx.quadraticCurveTo(cx - 4, cy + 8, cx, cy - 18); ctx.stroke();
    ellipse(cx - 24, cy - 22, 26, 13, '#4ade80');
    ellipse(cx + 24, cy - 34, 26, 13, '#22c55e');
    ellipse(cx, y + h - 12, 20, 13, '#b45309');
    circle(cx, cy - 46, 16, 'rgba(245,197,66,0.35)');
    circle(cx, cy - 46, 8, PAL.gold);
  } else if (art === 'sun' || art === 'surge' || art === 'bloom' || art === 'flower') {
    for (var p = 0; p < 8; p++) {
      var ang = p / 8 * 6.283;
      ellipse(cx + Math.cos(ang) * 30, cy - 12 + Math.sin(ang) * 30, 17, 11, p % 2 ? '#f472b6' : '#fbbf24');
    }
    circle(cx, cy - 12, 19, PAL.gold, '#92400e', 3);
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, cy + 8); ctx.quadraticCurveTo(cx + 8, cy + 34, cx, y + h); ctx.stroke();
  } else if (art === 'heart' || art === 'crown' || art === 'harvest') {
    ctx.save(); ctx.translate(cx, cy - 14); ctx.rotate(0.78);
    panel(-27, -27, 54, 54, art === 'heart' ? '#dc2626' : '#b45309', PAL.cream, 10);
    ctx.restore();
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
    for (var s2 = 0; s2 < 8; s2++) {
      var a2 = s2 / 8 * 6.283;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a2) * 38, cy - 14 + Math.sin(a2) * 38);
      ctx.lineTo(cx + Math.cos(a2) * 54, cy - 14 + Math.sin(a2) * 54);
      ctx.stroke();
    }
  } else if (art === 'root') {
    ctx.strokeStyle = '#92600f'; ctx.lineWidth = 8;
    [-46, -22, 0, 24, 48].forEach(function (off) {
      ctx.beginPath(); ctx.moveTo(cx, y + 8);
      ctx.quadraticCurveTo(cx + off * 0.5, cy, cx + off, y + h - 4); ctx.stroke();
    });
    ellipse(cx, y + 14, w * 0.4, 20, '#166534');
  } else if (art === 'acorn' || art === 'spore' || art === 'moss' || art === 'leaf') {
    for (var n = 0; n < 5; n++) {
      var ax = x + 24 + n * (w - 48) / 4, ay = cy - 26 + (n % 2) * 34;
      ellipse(ax, ay, 15, 19, art === 'spore' ? '#a3e635' : '#b45309');
      ellipse(ax, ay - 14, 16, 8, '#713f12');
    }
    ellipse(cx, y + h - 12, w * 0.44, 16, '#166534');
  } else { // dart and anything else: a glowing seed-dart
    ctx.save(); ctx.translate(cx, cy - 10); ctx.rotate(-0.7);
    panel(-9, -42, 18, 84, '#a3e635', PAL.cream, 8);
    ctx.restore();
    circle(cx, cy - 10, 30, 'rgba(163,230,53,0.25)');
  }
  ctx.restore();
  rr(x, y, w, h, 8); ctx.strokeStyle = 'rgba(245,197,66,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}

function drawCard(inst, x, y, w, h, opts) {
  opts = opts || {};
  var d = cardDef(inst);
  var scale = w / 172;
  ctx.save();
  if (opts.selected) { ctx.shadowColor = PAL.gold; ctx.shadowBlur = 26; }
  else { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5; }
  panel(x, y, w, h, '#fdf6e3', opts.selected ? PAL.gold : rarityColor(d.rarity), 14 * scale);
  ctx.restore();
  panel(x + 5 * scale, y + 5 * scale, w - 10 * scale, h - 10 * scale, '#f7ecd2', null, 11 * scale);
  // name banner
  panel(x + 8 * scale, y + 8 * scale, w - 16 * scale, 34 * scale, typeColor(d.type), null, 8 * scale);
  var nameSize = 18 * scale;
  ctx.font = '800 ' + nameSize + 'px Georgia, serif';
  while (ctx.measureText(cardName(inst)).width > w - 62 * scale && nameSize > 12) {
    nameSize -= 1;
    ctx.font = '800 ' + nameSize + 'px Georgia, serif';
  }
  text(cardName(inst), x + w / 2 + 14 * scale, y + 26 * scale, nameSize, '#fff', 'center', '800');
  // cost orb
  circle(x + 24 * scale, y + 25 * scale, 21 * scale, d.cost > G.energy && G.screen === 'battle' ? '#7f1d1d' : '#b45309', PAL.cream, 3);
  text(String(d.cost), x + 24 * scale, y + 26 * scale, 24 * scale, '#fff', 'center', '800');
  drawCardArt(d.art, x + 12 * scale, y + 48 * scale, w - 24 * scale, 64 * scale);
  // type + rarity line
  text(d.type + ' · ' + d.rarity, x + w / 2, y + 126 * scale, Math.max(12.5, 14 * scale), '#713f12', 'center', '800');
  // rules text, big enough to read on a contact sheet
  var lines = [];
  cardTextLines(inst).forEach(function (line) {
    wrapLines(line, w - 26 * scale, 16 * scale).forEach(function (wl) { lines.push(wl); });
  });
  var ty = y + 148 * scale;
  lines.slice(0, 5).forEach(function (line) {
    text(line, x + w / 2, ty, Math.max(14.5, 16 * scale), PAL.ink, 'center', '700');
    ty += 18 * scale;
  });
  if (d.growth || d.thorn || d.harvest) {
    panel(x + w / 2 - 54 * scale, y + h - 27 * scale, 108 * scale, 20 * scale, d.growth ? '#14532d' : '#3f6212', null, 10 * scale);
    text(d.growth ? '🌱 GROWTH' : '🌿 THORN', x + w / 2, y + h - 16 * scale, 12.5 * scale, '#ecfccb', 'center', '800');
  }
  if (opts.dim) { rr(x, y, w, h, 14 * scale); ctx.fillStyle = 'rgba(10,20,14,0.52)'; ctx.fill(); }
  if (opts.sold) {
    rr(x, y, w, h, 14 * scale); ctx.fillStyle = 'rgba(10,20,14,0.68)'; ctx.fill();
    text('SOLD', x + w / 2, y + h / 2, 34 * scale, PAL.gold, 'center', '800');
  }
}

function bigButton(x, y, w, h, label, sub, action, data, color) {
  var hover = mouseIn(x, y, w, h);
  panel(x, y, w, h, hover ? '#b45309' : (color || '#92400e'), PAL.gold, 16);
  var labelSize = 25;
  ctx.font = '800 ' + labelSize + 'px Georgia, serif';
  while (ctx.measureText(label).width > w - 28 && labelSize > 14) {
    labelSize -= 1;
    ctx.font = '800 ' + labelSize + 'px Georgia, serif';
  }
  text(label, x + w / 2, y + h / 2 - (sub ? 13 : 0), labelSize, '#fff', 'center', '800');
  if (sub) text(sub, x + w / 2, y + h / 2 + 20, 15, 'rgba(255,255,255,0.85)', 'center', '700');
  addHit(x, y, w, h, action, data);
  return { x: x, y: y, w: w, h: h };
}

// ---- map screen ---------------------------------------------------------------
function drawMap() {
  drawBackground(0.18);
  textShadow('THE CLIMB', 640, 82, 38, PAL.gold, 'center', '800');
  textShadow('Choose your next room — every path ends at the Heartrot Titan', 640, 116, 18, PAL.cream, 'center', '700');
  var avail = availableNodes();
  // paths first
  function drawEdge(a, b) {
    var taken = a.visited && b.visited;
    var open = avail.indexOf(b) !== -1 && (G.currentNode === a || G.currentNode === null);
    ctx.strokeStyle = taken ? PAL.gold : open ? 'rgba(74,222,128,0.9)' : 'rgba(253,246,227,0.28)';
    ctx.lineWidth = taken || open ? 5 : 3;
    ctx.setLineDash(taken || open ? [] : [7, 8]);
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 8, b.x, b.y);
    ctx.stroke(); ctx.setLineDash([]);
  }
  G.map.rows.forEach(function (rowNodes, r) {
    rowNodes.forEach(function (node) {
      node.next.forEach(function (col) {
        drawEdge(node, r >= MAP_ROWS - 1 ? G.map.boss : G.map.rows[r + 1][col]);
      });
    });
  });
  function drawNode(node) {
    var meta = NODE_META[node.type];
    var isAvail = avail.indexOf(node) !== -1;
    var isCurrent = G.currentNode === node;
    var r = node.type === 'boss' ? 34 : 23;
    if (isAvail) {
      var pulse = 1 + Math.sin(frameTime * 4) * 0.12;
      circle(node.x, node.y, r * 1.45 * pulse, 'rgba(74,222,128,0.22)');
      circle(node.x, node.y, r * 1.22, null, '#4ade80', 3);
    }
    circle(node.x, node.y, r, node.visited ? '#713f12' : meta.color, isCurrent ? PAL.gold : PAL.cream, isCurrent ? 5 : 3);
    text(meta.icon, node.x, node.y + 1, node.type === 'boss' ? 30 : 21, '#fff', 'center', '800');
    if (node.type === 'boss') textShadow('HEARTROT TITAN →', node.x + 150, node.y, 19, '#fca5a5', 'left', '800');
    if (isCurrent) textShadow('◀ YOU', node.x - r - 10, node.y, 16, PAL.gold, 'right', '800');
    if (isAvail) {
      textShadow(meta.label, node.x + r + 12, node.y, 16, PAL.cream, 'left', '800');
      addHit(node.x - r - 8, node.y - r - 8, (r + 8) * 2, (r + 8) * 2, 'node', node);
    }
  }
  G.map.rows.forEach(function (rowNodes) { rowNodes.forEach(drawNode); });
  drawNode(G.map.boss);
  G.mapNodeRects = avail.map(function (n) { return { x: n.x, y: n.y, type: n.type }; });
  // legend + run summary
  panel(1010, 170, 238, 330, 'rgba(4,20,13,0.88)', 'rgba(245,197,66,0.5)', 16);
  text('ROOMS', 1129, 200, 20, PAL.gold, 'center', '800');
  Object.keys(NODE_META).forEach(function (key, i) {
    var meta = NODE_META[key], ly = 238 + i * 42;
    circle(1052, ly, 16, meta.color, PAL.cream, 2);
    text(meta.icon, 1052, ly + 1, 16, '#fff', 'center', '800');
    text(meta.label + (key === 'elite' ? ' — relic!' : key === 'rest' ? ' — heal/upgrade' : key === 'shop' ? ' — spend gold' : ''), 1080, ly, 16.5, PAL.cream, 'left', '700');
  });
  panel(32, 170, 252, 210, 'rgba(4,20,13,0.88)', 'rgba(245,197,66,0.5)', 16);
  text('YOUR COVENANT', 158, 200, 19, PAL.gold, 'center', '800');
  text('♥ ' + G.hp + ' / ' + G.maxHp + ' HP', 56, 238, 19, '#fca5a5', 'left', '800');
  text('🪙 ' + G.gold + ' gold', 56, 272, 19, PAL.gold, 'left', '800');
  text('🃏 ' + G.deck.length + ' cards in deck', 56, 306, 19, PAL.cream, 'left', '700');
  text('🌰 ' + G.relics.length + ' Seed Relics', 56, 340, 19, PAL.mint, 'left', '700');
  drawWitch(158, 560, 0.62);
  drawBanner();
}

// ---- reward / shop / rest / event ---------------------------------------------
function drawReward() {
  drawBackground(0.35);
  textShadow('VICTORY!', 640, 108, 52, PAL.gold, 'center', '800');
  textShadow('Spoils: +' + G.rewardGold + ' gold' + (hasRelic('acorn-heart') ? '   ·   Acorn Heart healed 4 HP' : '') +
    (G.rewardRelic ? '   ·   Seed Relic: ' + RELICS[G.rewardRelic].icon + ' ' + RELICS[G.rewardRelic].name : ''),
    640, 152, 21, PAL.cream, 'center', '800');
  textShadow('Choose 1 card to add to your deck', 640, 192, 24, PAL.mint, 'center', '800');
  G.rewardRects = [];
  G.rewardCards.forEach(function (inst, i) {
    var x = 640 - 342 + i * 244, y = 228, w = 212, h = 284;
    var hover = mouseIn(x, y, w, h);
    drawCard(inst, x, y - (hover ? 14 : 0), w, h, {});
    G.rewardRects.push({ x: x, y: y, w: w, h: h });
    addHit(x, y - 14, w, h + 14, 'rewardCard', i);
  });
  bigButton(520, 548, 240, 62, 'SKIP CARD', 'keep the deck lean', 'rewardSkip', null, '#374151');
  drawFloatersAndParticles();
}

function drawShop() {
  drawBackground(0.4);
  textShadow('🍄 THE CANOPY SHOP', 640, 96, 42, PAL.gold, 'center', '800');
  textShadow('You have ' + G.gold + ' gold — click to buy', 640, 138, 21, PAL.cream, 'center', '800');
  if (G.pickMode === 'remove') return drawDeckPicker('Choose a card to prune (' + shopPrice(75) + ' gold)', 'removeCard');
  G.shopCards.forEach(function (item, i) {
    var x = 150 + i * 252, y = 176, w = 212, h = 284;
    drawCard(item.inst, x, y, w, h, { sold: item.sold, dim: !item.sold && G.gold < item.price });
    panel(x + 36, y + h + 12, 140, 42, G.gold >= item.price && !item.sold ? '#713f12' : '#374151', PAL.gold, 21);
    text('🪙 ' + item.price, x + w / 2, y + h + 34, 22, '#fff', 'center', '800');
    if (!item.sold) addHit(x, y, w, h + 56, 'shopCard', i);
  });
  // relic + removal services on the right
  var rx = 930;
  panel(rx, 176, 300, 196, 'rgba(4,20,13,0.9)', PAL.gold, 16);
  if (G.shopRelic) {
    var relic = RELICS[G.shopRelic.id];
    text(relic.icon + '  ' + relic.name, rx + 150, 214, 22, PAL.gold, 'center', '800');
    wrapLines(relic.desc, 262, 17).forEach(function (line, li) {
      text(line, rx + 150, 250 + li * 23, 17, PAL.cream, 'center', '600');
    });
    panel(rx + 80, 306, 140, 42, G.gold >= G.shopRelic.price && !G.shopRelic.sold ? '#713f12' : '#374151', PAL.gold, 21);
    text(G.shopRelic.sold ? 'SOLD' : '🪙 ' + G.shopRelic.price, rx + 150, 328, 22, '#fff', 'center', '800');
    if (!G.shopRelic.sold) addHit(rx, 176, 300, 196, 'shopRelic', null);
  } else text('Relics sold out', rx + 150, 268, 20, PAL.cream, 'center', '700');
  panel(rx, 392, 300, 120, 'rgba(4,20,13,0.9)', 'rgba(253,246,227,0.5)', 16);
  text('✂ Prune a card', rx + 150, 428, 22, PAL.cream, 'center', '800');
  text(G.shopRemoved ? 'Already pruned here' : 'Remove 1 card · 🪙 ' + shopPrice(75), rx + 150, 464, 18, PAL.mint, 'center', '700');
  if (!G.shopRemoved && G.gold >= shopPrice(75)) addHit(rx, 392, 300, 120, 'shopRemoveMode', null);
  bigButton(520, 610, 240, 62, 'LEAVE SHOP', 'back to the climb', 'toMap', null);
  drawBanner();
}

function drawDeckPicker(title, action) {
  textShadow(title, 640, 150, 30, PAL.cream, 'center', '800');
  var perRow = 7, w = 150, h = 201, gap = 14;
  var rows = Math.ceil(G.deck.length / perRow);
  var startY = rows > 2 ? 178 : 210;
  G.deck.forEach(function (inst, i) {
    var col = i % perRow, row = Math.floor(i / perRow);
    var rowCount = Math.min(perRow, G.deck.length - row * perRow);
    var x = 640 - (rowCount * (w + gap) - gap) / 2 + col * (w + gap);
    var y = startY + row * (h + 12);
    var locked = action === 'upgradeCard' && inst.up;
    drawCard(inst, x, y, w, h, { dim: locked });
    if (!locked) addHit(x, y, w, h, action, i);
  });
  bigButton(540, 636, 200, 54, 'BACK', null, 'pickBack', null, '#374151');
}

function drawRest() {
  drawBackground(0.3);
  ellipse(640, 560, 420, 90, 'rgba(245,197,66,0.10)');
  drawWitch(300, 560, 0.95);
  textShadow('✿ REST CLEARING', 640, 110, 46, PAL.gold, 'center', '800');
  textShadow('Fireflies, soft moss, a moment to breathe. HP ' + G.hp + ' / ' + G.maxHp, 640, 156, 21, PAL.cream, 'center', '800');
  if (G.pickMode === 'upgrade') return drawDeckPicker('Choose a card to upgrade (+45% power)', 'upgradeCard');
  bigButton(470, 250, 340, 92, 'REST — HEAL ' + Math.round(G.maxHp * 0.3) + ' HP', 'recover before the next room', 'restHeal', null, '#166534');
  bigButton(470, 372, 340, 92, 'GRAFT — UPGRADE A CARD', 'one card grows permanently stronger', 'restUpgradeMode', null, '#6d28d9');
}

function drawEvent() {
  drawBackground(0.35);
  var ev = G.eventData;
  textShadow('?  ' + ev.title.toUpperCase(), 640, 104, 40, PAL.gold, 'center', '800');
  panel(290, 150, 700, 150, 'rgba(4,20,13,0.9)', 'rgba(245,197,66,0.55)', 18);
  wrapLines(ev.body, 640, 20).forEach(function (line, li) {
    text(line, 640, 196 + li * 28, 20, PAL.cream, 'center', '600');
  });
  if (G.eventResult) {
    panel(290, 330, 700, 110, 'rgba(20,83,45,0.92)', PAL.gold, 18);
    wrapLines(G.eventResult, 640, 21).forEach(function (line, li) {
      text(line, 640, 372 + li * 28, 21, '#bbf7d0', 'center', '700');
    });
    bigButton(500, 486, 280, 66, 'CONTINUE CLIMBING', null, 'toMap', null);
  } else {
    ev.choices.forEach(function (choice, i) {
      bigButton(340, 336 + i * 92, 600, 76, choice.label, null, 'eventChoice', i, i === 0 ? '#166534' : '#374151');
    });
  }
  drawBanner();
}

// ---- title and endings ----------------------------------------------------------
function drawTitle() {
  drawBackground(0);
  drawWitch(1010, 640, 1.28);
  // a fan of signature cards, bottom-left
  ['thorn-lash', 'verdant-surge', 'crown-of-thorns'].forEach(function (id, i) {
    ctx.save();
    ctx.translate(104 + i * 116, 606);
    ctx.rotate((i - 1) * 0.13);
    drawCard(makeCardInstance(id), -72, -96, 144, 193, {});
    ctx.restore();
  });
  textShadow('THORNBOUND', 470, 138, 84, PAL.gold, 'center', '800');
  textShadow('C O V E N A N T', 470, 208, 52, PAL.cream, 'center', '800');
  textShadow('A roguelike deckbuilder up the rotting World-Tree', 470, 256, 23, PAL.mint, 'center', '700');
  panel(120, 292, 700, 128, 'rgba(4,20,13,0.85)', 'rgba(245,197,66,0.55)', 16);
  var how = [
    '🌿 Plant THORN — it bursts every turn and spreads when its host dies.',
    '🌱 Chain GROWTH cards in sequence — each link hits harder.',
    '⚔ Read enemy INTENTS, spend 3 Energy, climb 11 floors, kill the Titan.'
  ];
  how.forEach(function (line, i) { text(line, 150, 326 + i * 38, 20, PAL.cream, 'left', '700'); });
  G.startRect = bigButton(470, 452, 300, 76, '▶  BEGIN THE CLIMB', 'Enter · seed "' + SEED_TEXT + '"', 'startRun', null, '#166534');
  textShadow('Mouse + keyboard · 1–5 play cards · Space ends turn · ?seed= changes the tree', 720, 566, 16, 'rgba(253,246,227,0.8)', 'center', '600');
}

function drawEnding(won) {
  drawBackground(won ? 0.1 : 0.55);
  if (won) drawWitch(640, 620, 1.15);
  textShadow(won ? '♛ THE TREE BREATHES AGAIN' : 'THE ROT CLAIMS YOU', 640, 150, 54, won ? PAL.gold : '#f87171', 'center', '800');
  textShadow(won ? 'The Heartrot Titan falls. Dawn returns to the canopy.' :
    'Your seeds scatter on the roots. Another witch will climb.', 640, 206, 23, PAL.cream, 'center', '700');
  panel(440, 252, 400, 196, 'rgba(4,20,13,0.9)', PAL.gold, 18);
  var rows = [
    ['Floors climbed', G.floor + ' / 11'],
    ['Enemies slain', G.kills],
    ['Cards played', G.cardsPlayed],
    ['Deck size', G.deck.length + ' cards'],
    ['Seed Relics', G.relics.length],
    ['SCORE', G.score]
  ];
  rows.forEach(function (row, i) {
    text(row[0], 480, 288 + i * 28, 19, PAL.mint, 'left', '700');
    text(String(row[1]), 800, 288 + i * 28, 19, i === 5 ? PAL.gold : PAL.cream, 'right', '800');
  });
  G.startRect = bigButton(490, 492, 300, 72, '↻  CLIMB AGAIN', 'Enter / R · same seed, new choices', 'startRun', null, '#166534');
}
