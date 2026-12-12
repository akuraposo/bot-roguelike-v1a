// 7-render-battle.js — the painted World-Tree, the hedge-witch, procedural
// rot-kin with big intent badges, and the full combat HUD.
'use strict';

function drawBackground(dim) {
  var grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0a2e1f');
  grad.addColorStop(0.55, '#0c3a26');
  grad.addColorStop(1, '#05170f');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  // moon + stars through the canopy
  STARS.forEach(function (s) { circle(s.x, s.y, s.r, 'rgba(253,246,227,0.5)'); });
  var moon = ctx.createRadialGradient(1120, 96, 8, 1120, 96, 120);
  moon.addColorStop(0, 'rgba(253,246,227,0.95)');
  moon.addColorStop(0.35, 'rgba(253,246,227,0.35)');
  moon.addColorStop(1, 'rgba(253,246,227,0)');
  ctx.fillStyle = moon; ctx.fillRect(980, 0, 300, 240);
  circle(1120, 96, 34, '#fdf6e3');
  circle(1108, 86, 7, 'rgba(180,170,140,0.5)');
  circle(1132, 108, 5, 'rgba(180,170,140,0.5)');
  // the giant trunk, leaning over the battlefield
  ctx.fillStyle = '#241708';
  ctx.beginPath();
  ctx.moveTo(430, H); ctx.quadraticCurveTo(500, 380, 560, 120);
  ctx.lineTo(700, 0); ctx.lineTo(820, 0);
  ctx.quadraticCurveTo(720, 300, 760, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,84,40,0.55)'; ctx.lineWidth = 5;
  for (var i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(500 + i * 34, H);
    ctx.quadraticCurveTo(560 + i * 26, 380, 620 + i * 24, 40);
    ctx.stroke();
  }
  // branches + canopy blobs
  ctx.strokeStyle = '#241708'; ctx.lineCap = 'round';
  [[640, 120, 300, 40, 34], [680, 90, 1020, 30, 30], [600, 200, 180, 130, 24], [720, 180, 1160, 120, 22]].forEach(function (b) {
    ctx.lineWidth = b[4];
    ctx.beginPath(); ctx.moveTo(b[0], b[1]);
    ctx.quadraticCurveTo((b[0] + b[2]) / 2, Math.min(b[1], b[3]) - 40, b[2], b[3]);
    ctx.stroke();
  });
  var canopy = [[160, 40, 190], [420, 10, 220], [760, 0, 240], [1080, 30, 210], [60, 130, 130], [1230, 140, 140]];
  canopy.forEach(function (c, idx) {
    ellipse(c[0], c[1], c[2], c[2] * 0.52, idx % 2 ? 'rgba(20,83,45,0.92)' : 'rgba(12,60,36,0.95)');
    ellipse(c[0] - 40, c[1] + 18, c[2] * 0.6, c[2] * 0.34, 'rgba(34,120,64,0.5)');
  });
  // hanging vines
  ctx.strokeStyle = 'rgba(74,222,128,0.35)'; ctx.lineWidth = 3;
  for (var v = 0; v < 9; v++) {
    var vx = 90 + v * 140 + (v % 3) * 26;
    ctx.beginPath(); ctx.moveTo(vx, 0);
    ctx.quadraticCurveTo(vx + 22, 90, vx - 8, 150 + (v % 4) * 34);
    ctx.stroke();
  }
  // root floor
  ctx.fillStyle = '#0a2417';
  ctx.beginPath(); ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(320, 438, 640, 462);
  ctx.quadraticCurveTo(960, 486, W, 452);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,62,30,0.8)'; ctx.lineWidth = 7;
  for (var r2 = 0; r2 < 6; r2++) {
    ctx.beginPath();
    ctx.moveTo(560 + r2 * 30, 470);
    ctx.quadraticCurveTo(430 + r2 * 90, 505, 240 + r2 * 190, 478);
    ctx.stroke();
  }
  // mist + fireflies
  ellipse(320, 455, 360, 34, 'rgba(220,252,231,0.07)');
  ellipse(980, 470, 380, 30, 'rgba(220,252,231,0.06)');
  FIREFLIES.forEach(function (f) {
    var fx = f.x + Math.sin(frameTime * f.s + f.p) * 16;
    var fy = f.y + Math.cos(frameTime * f.s * 0.8 + f.p) * 10;
    var glow = 0.35 + 0.65 * Math.abs(Math.sin(frameTime * 1.4 + f.p));
    circle(fx, fy, f.r * 3.2, 'rgba(245,197,66,' + (0.10 * glow) + ')');
    circle(fx, fy, f.r, 'rgba(253,224,130,' + glow + ')');
  });
  if (dim) { ctx.fillStyle = 'rgba(3,12,8,' + dim + ')'; ctx.fillRect(0, 0, W, H); }
}

function drawTopBar() {
  panel(0, 0, W, 54, 'rgba(4,20,13,0.88)', 'rgba(245,197,66,0.35)', 0);
  text('🌿 THORNBOUND COVENANT', 18, 28, 21, PAL.gold, 'left', '800');
  text('♥ ' + G.hp + ' / ' + G.maxHp, 330, 28, 21, G.hp <= G.maxHp * 0.3 ? '#f87171' : '#fca5a5', 'left', '800');
  text('🪙 ' + G.gold + ' gold', 470, 28, 21, PAL.gold, 'left', '800');
  text('🃏 Deck ' + G.deck.length, 620, 28, 20, PAL.cream, 'left', '700');
  text('Floor ' + Math.max(1, G.floor) + ' / 11', 750, 28, 20, PAL.mint, 'left', '700');
  // relic row, right-aligned
  var rx = W - 18;
  for (var i = G.relics.length - 1; i >= 0; i--) {
    var relic = RELICS[G.relics[i]];
    circle(rx - 19, 27, 19, 'rgba(245,197,66,0.16)', 'rgba(245,197,66,0.65)', 2);
    text(relic.icon, rx - 19, 28, 19, PAL.cream, 'center', '400');
    if (mouseIn(rx - 40, 4, 42, 46)) {
      panel(rx - 300, 58, 290, 64, 'rgba(4,20,13,0.95)', PAL.gold, 10);
      text(relic.name, rx - 284, 78, 18, PAL.gold, 'left', '800');
      wrapLines(relic.desc, 262, 15).forEach(function (line, li) {
        text(line, rx - 284, 100 + li * 18, 15, PAL.cream, 'left', '600');
      });
    }
    rx -= 46;
  }
  text('Seed Relics', rx - 6, 28, 16, PAL.mint, 'right', '700');
}

function drawWitch(cx, groundY, scale) {
  var bob = Math.sin(frameTime * 2) * 4;
  var y = groundY + bob;
  ellipse(cx, groundY + 8, 74 * scale, 15 * scale, 'rgba(0,0,0,0.45)');
  // cloak
  ctx.fillStyle = '#14532d';
  ctx.beginPath();
  ctx.moveTo(cx - 58 * scale, y);
  ctx.quadraticCurveTo(cx - 46 * scale, y - 150 * scale, cx, y - 168 * scale);
  ctx.quadraticCurveTo(cx + 46 * scale, y - 150 * scale, cx + 58 * scale, y);
  ctx.quadraticCurveTo(cx, y + 14 * scale, cx - 58 * scale, y);
  ctx.fill();
  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.moveTo(cx - 34 * scale, y);
  ctx.quadraticCurveTo(cx - 26 * scale, y - 140 * scale, cx, y - 156 * scale);
  ctx.quadraticCurveTo(cx + 26 * scale, y - 140 * scale, cx + 34 * scale, y);
  ctx.closePath(); ctx.fill();
  // gold trim + belt of seeds
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 4 * scale;
  ctx.beginPath(); ctx.moveTo(cx - 50 * scale, y - 8 * scale);
  ctx.quadraticCurveTo(cx, y + 8 * scale, cx + 50 * scale, y - 8 * scale); ctx.stroke();
  for (var s = -2; s <= 2; s++) circle(cx + s * 17 * scale, y - 84 * scale, 6 * scale, PAL.gold, '#92400e', 1.5);
  // head, hair, hat
  circle(cx, y - 182 * scale, 27 * scale, '#f2c9a0');
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath(); ctx.arc(cx, y - 188 * scale, 28 * scale, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ellipse(cx - 26 * scale, y - 150 * scale, 10 * scale, 34 * scale, '#7c2d12');
  ellipse(cx + 26 * scale, y - 150 * scale, 10 * scale, 34 * scale, '#7c2d12');
  circle(cx - 9 * scale, y - 182 * scale, 3.2 * scale, PAL.ink);
  circle(cx + 9 * scale, y - 182 * scale, 3.2 * scale, PAL.ink);
  ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 2.4 * scale;
  ctx.beginPath(); ctx.arc(cx, y - 172 * scale, 8 * scale, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#1b4332';
  ellipse(cx, y - 204 * scale, 62 * scale, 13 * scale, '#1b4332');
  ctx.beginPath();
  ctx.moveTo(cx - 34 * scale, y - 204 * scale);
  ctx.quadraticCurveTo(cx - 8 * scale, y - 282 * scale, cx + 30 * scale, y - 296 * scale);
  ctx.quadraticCurveTo(cx + 16 * scale, y - 248 * scale, cx + 34 * scale, y - 204 * scale);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(cx - 35 * scale, y - 216 * scale, 70 * scale, 9 * scale);
  circle(cx + 30 * scale, y - 296 * scale, 7 * scale, PAL.gold);
  // staff with a glowing seed-crystal
  ctx.strokeStyle = '#5b3a1a'; ctx.lineWidth = 7 * scale; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 62 * scale, y);
  ctx.quadraticCurveTo(cx + 70 * scale, y - 130 * scale, cx + 78 * scale, y - 238 * scale); ctx.stroke();
  var pulse = 0.7 + 0.3 * Math.sin(frameTime * 3.2);
  circle(cx + 80 * scale, y - 252 * scale, 26 * scale, 'rgba(74,222,128,' + (0.25 * pulse) + ')');
  ctx.save();
  ctx.translate(cx + 80 * scale, y - 252 * scale); ctx.rotate(0.6);
  panel(-11 * scale, -16 * scale, 22 * scale, 32 * scale, '#4ade80', PAL.cream, 5);
  ctx.restore();
  // arm to staff
  ctx.strokeStyle = '#14532d'; ctx.lineWidth = 15 * scale;
  ctx.beginPath(); ctx.moveTo(cx + 30 * scale, y - 140 * scale);
  ctx.quadraticCurveTo(cx + 58 * scale, y - 128 * scale, cx + 66 * scale, y - 108 * scale); ctx.stroke();
  circle(cx + 67 * scale, y - 106 * scale, 9 * scale, '#f2c9a0');
}

// Procedural rot-kin: one painter, many silhouettes.
function drawEnemyBody(e, cx, groundY) {
  var s = e.scale;
  var bob = Math.sin(frameTime * 1.7 + cx * 0.01) * 5;
  var lungeX = e.lunge > 0 ? -34 * Math.sin((0.35 - e.lunge) / 0.35 * Math.PI) : 0;
  var x = cx + lungeX, y = groundY + bob;
  ellipse(cx, groundY + 10, 86 * s, 16 * s, 'rgba(0,0,0,0.5)');
  var body = { 'bramble-imp': '#3f6212', 'spore-hound': '#57534e', 'root-crawler': '#44403c',
    'thorn-sprite': '#166534', 'rot-stag': '#713f12', 'mire-witch': '#365314',
    'bark-golem': '#4a3721', 'widow-moth': '#581c87', 'antler-knight': '#334155',
    'bog-mother': '#1a2e05', 'heartrot-titan': '#3b1106' }[e.kind] || '#365314';
  var accent = e.boss ? '#ef4444' : e.elite ? '#c084fc' : '#a3e635';

  if (e.kind === 'rot-stag' || e.kind === 'antler-knight') {
    // four-legged / armoured frame with great antlers
    ctx.fillStyle = body;
    ellipse(x, y - 105 * s, 82 * s, 52 * s, body);
    [-52, -20, 34, 62].forEach(function (lx) { ctx.fillRect(x + lx * s - 8 * s, y - 78 * s, 16 * s, 78 * s); });
    ctx.beginPath(); ctx.moveTo(x - 62 * s, y - 128 * s);
    ctx.quadraticCurveTo(x - 96 * s, y - 196 * s, x - 78 * s, y - 222 * s);
    ctx.lineTo(x - 30 * s, y - 210 * s);
    ctx.quadraticCurveTo(x - 34 * s, y - 160 * s, x - 18 * s, y - 132 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d6c7a8'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    [-1, 1].forEach(function (side) {
      ctx.beginPath(); ctx.moveTo(x - 62 * s + side * 14 * s, y - 218 * s);
      ctx.quadraticCurveTo(x - 78 * s + side * 52 * s, y - 292 * s, x - 52 * s + side * 84 * s, y - 322 * s);
      ctx.stroke();
      ctx.lineWidth = 5 * s;
      ctx.beginPath(); ctx.moveTo(x - 74 * s + side * 40 * s, y - 276 * s);
      ctx.lineTo(x - 96 * s + side * 58 * s, y - 318 * s); ctx.stroke();
      ctx.lineWidth = 7 * s;
    });
    ellipse(x - 56 * s, y - 198 * s, 30 * s, 24 * s, '#57300c');
    circle(x - 66 * s, y - 202 * s, 6 * s, accent);
    ellipse(x - 82 * s, y - 186 * s, 12 * s, 9 * s, '#2b1a06');
    if (e.kind === 'antler-knight') { panel(x - 40 * s, y - 158 * s, 84 * s, 66 * s, '#64748b', '#cbd5e1', 12 * s); }
  } else if (e.kind === 'widow-moth' || e.kind === 'thorn-sprite') {
    // winged things
    var flap = Math.sin(frameTime * 9 + cx) * 0.35;
    ctx.save(); ctx.translate(x, y - 150 * s);
    [-1, 1].forEach(function (side) {
      ctx.save(); ctx.rotate(side * (0.5 + flap));
      ellipse(side * 78 * s, -28 * s, 82 * s, 40 * s, e.kind === 'widow-moth' ? 'rgba(168,85,247,0.75)' : 'rgba(74,222,128,0.7)');
      ellipse(side * 62 * s, 26 * s, 58 * s, 30 * s, e.kind === 'widow-moth' ? 'rgba(88,28,135,0.8)' : 'rgba(22,101,52,0.8)');
      circle(side * 96 * s, -34 * s, 13 * s, 'rgba(253,246,227,0.85)');
      ctx.restore();
    });
    ctx.restore();
    ellipse(x, y - 138 * s, 34 * s, 62 * s, body);
    circle(x, y - 212 * s, 26 * s, body);
    circle(x - 9 * s, y - 216 * s, 5 * s, accent);
    circle(x + 9 * s, y - 216 * s, 5 * s, accent);
    ctx.strokeStyle = body; ctx.lineWidth = 6 * s;
    [-1, 1].forEach(function (side) {
      ctx.beginPath(); ctx.moveTo(x + side * 10 * s, y - 234 * s);
      ctx.quadraticCurveTo(x + side * 34 * s, y - 272 * s, x + side * 48 * s, y - 262 * s); ctx.stroke();
    });
  } else if (e.kind === 'heartrot-titan' || e.kind === 'bark-golem' || e.kind === 'bog-mother') {
    // hulking trunk-golems with a glowing rot-heart
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(x - 92 * s, y);
    ctx.quadraticCurveTo(x - 108 * s, y - 190 * s, x - 52 * s, y - 252 * s);
    ctx.quadraticCurveTo(x, y - 282 * s, x + 52 * s, y - 252 * s);
    ctx.quadraticCurveTo(x + 108 * s, y - 190 * s, x + 92 * s, y);
    ctx.quadraticCurveTo(x, y + 16 * s, x - 92 * s, y);
    ctx.fill();
    ctx.strokeStyle = body; ctx.lineWidth = 30 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 84 * s, y - 208 * s);
    ctx.quadraticCurveTo(x - 150 * s, y - 150 * s, x - 138 * s, y - 62 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 84 * s, y - 208 * s);
    ctx.quadraticCurveTo(x + 152 * s, y - 168 * s, x + 140 * s, y - 84 * s); ctx.stroke();
    // branch crown
    ctx.lineWidth = 11 * s;
    [-70, -34, 0, 36, 72].forEach(function (bx, i) {
      ctx.beginPath(); ctx.moveTo(x + bx * 0.5 * s, y - 262 * s);
      ctx.quadraticCurveTo(x + bx * s, y - 330 * s, x + bx * 1.35 * s, y - (352 + (i % 2) * 34) * s);
      ctx.stroke();
    });
    ellipse(x, y - 268 * s, 78 * s, 30 * s, 'rgba(20,83,45,0.85)');
    // eyes + maw
    circle(x - 26 * s, y - 228 * s, 8 * s, accent);
    circle(x + 26 * s, y - 228 * s, 8 * s, accent);
    ctx.fillStyle = '#170a04';
    ellipse(x, y - 192 * s, 30 * s, 15 * s, '#170a04');
    ctx.fillStyle = '#e7e5e4';
    for (var t = -2; t <= 2; t++) {
      ctx.beginPath();
      ctx.moveTo(x + t * 12 * s - 5 * s, y - 204 * s);
      ctx.lineTo(x + t * 12 * s + 5 * s, y - 204 * s);
      ctx.lineTo(x + t * 12 * s, y - 188 * s);
      ctx.closePath(); ctx.fill();
    }
    // the rot-heart
    var hpulse = 0.75 + 0.25 * Math.sin(frameTime * 4);
    circle(x, y - 128 * s, 44 * s, 'rgba(239,68,68,' + (0.22 * hpulse) + ')');
    ctx.save(); ctx.translate(x, y - 128 * s); ctx.rotate(0.78);
    panel(-21 * s, -21 * s, 42 * s, 42 * s, '#dc2626', '#fecaca', 8 * s);
    ctx.restore();
    ctx.strokeStyle = 'rgba(239,68,68,0.65)'; ctx.lineWidth = 4 * s;
    [[-70, -90], [66, -96], [-40, -44], [44, -40]].forEach(function (p) {
      ctx.beginPath(); ctx.moveTo(x, y - 128 * s);
      ctx.quadraticCurveTo(x + p[0] * 0.6 * s, y + (p[1] - 30) * s, x + p[0] * s, y + p[1] * s);
      ctx.stroke();
    });
  } else {
    // imps, hounds, crawlers, witches: hunched bodies, horns or a hat
    ctx.fillStyle = body;
    ellipse(x, y - 92 * s, 62 * s, 78 * s, body);
    circle(x, y - 186 * s, 40 * s, body);
    ctx.strokeStyle = body; ctx.lineWidth = 20 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 48 * s, y - 128 * s);
    ctx.quadraticCurveTo(x - 92 * s, y - 92 * s, x - 84 * s, y - 34 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 48 * s, y - 128 * s);
    ctx.quadraticCurveTo(x + 92 * s, y - 100 * s, x + 86 * s, y - 44 * s); ctx.stroke();
    if (e.kind === 'mire-witch') {
      ellipse(x, y - 220 * s, 66 * s, 13 * s, '#1a2e05');
      ctx.fillStyle = '#1a2e05';
      ctx.beginPath(); ctx.moveTo(x - 34 * s, y - 220 * s);
      ctx.quadraticCurveTo(x + 6 * s, y - 306 * s, x + 44 * s, y - 318 * s);
      ctx.quadraticCurveTo(x + 24 * s, y - 262 * s, x + 34 * s, y - 220 * s);
      ctx.closePath(); ctx.fill();
      circle(x + 88 * s, y - 120 * s, 15 * s, 'rgba(167,139,250,0.9)');
      circle(x + 88 * s, y - 120 * s, 28 * s, 'rgba(167,139,250,0.25)');
    } else {
      ctx.fillStyle = '#d6c7a8';
      [-1, 1].forEach(function (side) {
        ctx.beginPath();
        ctx.moveTo(x + side * 30 * s, y - 214 * s);
        ctx.quadraticCurveTo(x + side * 62 * s, y - 262 * s, x + side * 44 * s, y - 292 * s);
        ctx.quadraticCurveTo(x + side * 30 * s, y - 252 * s, x + side * 14 * s, y - 226 * s);
        ctx.closePath(); ctx.fill();
      });
    }
    circle(x - 14 * s, y - 192 * s, 6 * s, accent);
    circle(x + 14 * s, y - 192 * s, 6 * s, accent);
    ctx.fillStyle = '#170a04';
    ellipse(x, y - 162 * s, 20 * s, 10 * s, '#170a04');
    ctx.fillStyle = '#e7e5e4';
    [-12, 0, 12].forEach(function (tx) {
      ctx.beginPath();
      ctx.moveTo(x + tx * s - 4 * s, y - 170 * s);
      ctx.lineTo(x + tx * s + 4 * s, y - 170 * s);
      ctx.lineTo(x + tx * s, y - 156 * s);
      ctx.closePath(); ctx.fill();
    });
    if (e.kind === 'spore-hound' || e.kind === 'root-crawler') {
      for (var m = 0; m < 7; m++) {
        var mx = x + (m - 3) * 24 * s, my = y - (150 + (m % 3) * 26) * s;
        ctx.fillStyle = '#e7e5e4'; ctx.fillRect(mx - 3 * s, my, 6 * s, 14 * s);
        ellipse(mx, my, 15 * s, 9 * s, m % 2 ? '#b45309' : '#92400e');
      }
    }
  }
  // planted Thorn visibly bristles from the body
  if (e.thorn > 0) {
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    var spikes = Math.min(14, 4 + e.thorn);
    for (var sp = 0; sp < spikes; sp++) {
      var ang = (sp / spikes) * 6.283 + cx * 0.01;
      var bx2 = x + Math.cos(ang) * 52 * s, by2 = y - 128 * s + Math.sin(ang) * 74 * s;
      ctx.beginPath(); ctx.moveTo(bx2, by2);
      ctx.lineTo(bx2 + Math.cos(ang) * 17, by2 + Math.sin(ang) * 17);
      ctx.stroke();
      circle(bx2 + Math.cos(ang) * 19, by2 + Math.sin(ang) * 19, 2.8, '#bbf7d0');
    }
  }
  if (e.flash > 0) {
    ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.55, e.flash * 2.2) + ')';
    ellipse(x, y - 140 * s, 92 * s, 140 * s, ctx.fillStyle);
  }
}

function enemySlots() {
  var n = G.enemies.length;
  if (n === 1) return [880];
  if (n === 2) return [716, 1036];
  return [596, 856, 1116];
}

function drawIntentBadge(e, cx, topY) {
  var label = intentLabel(e);
  ctx.font = '800 21px Georgia, serif';
  var w = ctx.measureText(label).width + 58;
  var x = cx - w / 2, y = topY;
  panel(x, y, w, 42, intentColor(e), PAL.cream, 21);
  var icon = { atk: '⚔', block: '🛡', buff: '▲', hex: '✦' }[e.intent.t] || '!';
  text(icon, x + 24, y + 22, 22, '#fff', 'center', '800');
  text(label, x + 42, y + 22, 21, '#fff', 'left', '800');
  text('INTENT', cx, y - 11, 12, 'rgba(253,246,227,0.75)', 'center', '800');
}

function drawStatusChips(e, cx, y) {
  var chips = [];
  if (e.thorn > 0) chips.push(['🌿 THORN ' + e.thorn, '#14532d', '#bbf7d0']);
  if (e.poison > 0) chips.push(['☣ POISON ' + e.poison, '#365314', '#d9f99d']);
  if (e.vuln > 0) chips.push(['VULN ' + e.vuln, '#7c2d12', '#fed7aa']);
  if (e.weak > 0) chips.push(['WEAK ' + e.weak, '#4c1d95', '#ddd6fe']);
  if (e.strength > 0) chips.push(['STR +' + e.strength, '#713f12', '#fde68a']);
  if (e.block > 0) chips.push(['🛡 ' + e.block, '#1e3a8a', '#bfdbfe']);
  if (!chips.length) return;
  ctx.font = '800 15px Georgia, serif';
  var widths = chips.map(function (c) { return ctx.measureText(c[0]).width + 20; });
  var total = widths.reduce(function (a, b) { return a + b + 6; }, -6);
  var x = cx - total / 2;
  chips.forEach(function (c, i) { chip(x, y, c[0], c[1], c[2], 15); x += widths[i] + 6; });
}

function drawBattle() {
  drawBackground(0);
  var slots = enemySlots();
  G.enemies.forEach(function (e, i) { e.x = slots[i]; });

  // player side
  drawWitch(185, 468, 0.92);
  panel(48, 74, 274, 92, 'rgba(4,20,13,0.82)', 'rgba(245,197,66,0.5)', 14);
  text('Hedge-Witch of the Covenant', 64, 96, 17, PAL.cream, 'left', '800');
  hpBar(64, 110, 242, 26, G.hp, G.maxHp, '♥ ' + G.hp + ' / ' + G.maxHp);
  var px = 64;
  if (G.block > 0) px += chip(px, 142, '🛡 BLOCK ' + G.block, '#1e3a8a', '#bfdbfe', 14) + 6;
  if (G.thornArmor > 0) px += chip(px, 142, '🌿 THORN ARMOR ' + G.thornArmor, '#14532d', '#bbf7d0', 14) + 6;
  if (G.playerWeak > 0) px += chip(px, 142, 'WEAK ' + G.playerWeak, '#4c1d95', '#ddd6fe', 14) + 6;
  if (G.playerVuln > 0) chip(px, 142, 'VULN ' + G.playerVuln, '#7c2d12', '#fed7aa', 14);
  if (G.block === 0 && G.thornArmor === 0 && !G.playerWeak && !G.playerVuln) {
    text('No Block — play a Skill or take the hit', 64, 154, 14, 'rgba(253,246,227,0.65)', 'left', '600');
  }
  var powerNames = Object.keys(G.powers).map(function (p) {
    return { heartwood: 'Heartwood Rite', covenant: 'Covenant Seed', roots: 'Deep Roots', crown: 'Crown of Thorns' }[p];
  });
  if (powerNames.length) {
    text('✦ ' + powerNames.join('  ·  '), 64, 186, 15, PAL.violet, 'left', '800');
  }

  // enemies
  G.enemies.forEach(function (e, i) {
    var cx = slots[i];
    if (e.dead) {
      ellipse(cx, 462, 80 * e.scale, 16, 'rgba(0,0,0,0.55)');
      text('✿ slain ✿', cx, 448, 17, 'rgba(253,246,227,0.55)', 'center', '700');
      return;
    }
    var targeted = G.selected >= 0;
    if (targeted && mouseIn(cx - 105, 120, 210, 350)) {
      ellipse(cx, 330, 118 * e.scale, 185 * e.scale, 'rgba(245,197,66,0.16)');
    }
    drawEnemyBody(e, cx, 468);
    var topY = 108;
    drawIntentBadge(e, cx, topY);
    textShadow((e.elite ? '☠ ELITE · ' : e.boss ? '♛ BOSS · ' : '') + e.name, cx, topY + 62, e.boss ? 27 : 22, e.boss || e.elite ? PAL.gold : PAL.cream, 'center', '800');
    hpBar(cx - 105, 444, 210, 25, e.hp, e.maxHp, e.hp + ' / ' + e.maxHp + ' HP');
    drawStatusChips(e, cx, 412);
    addHit(cx - 110, 110, 220, 400, 'enemy', i);
  });

  // turn label sits over the energy orb; the chain pill rides above the hand
  panel(14, 496, 182, 36, 'rgba(4,20,13,0.88)', 'rgba(245,197,66,0.5)', 18);
  text('Turn ' + G.turn + (G.phase === 'player' ? ' — your move' : ' — enemy turn'), 105, 515, 17, PAL.cream, 'center', '800');
  if (G.selected >= 0) {
    panel(430, 436, 420, 38, 'rgba(113,63,18,0.96)', PAL.gold, 19);
    text('Choose a target for ' + cardName(G.hand[G.selected]) + '  (Esc to cancel)', 640, 456, 18, PAL.cream, 'center', '800');
  } else if (G.chain > 0) {
    var cw = 340;
    panel(640 - cw / 2, 58, cw, 36, 'rgba(20,83,45,0.94)', PAL.gold, 18);
    text('🌱 GROWTH CHAIN x' + G.chain + (G.chain > 1 ? '  (+' + (G.chain - 1) * 3 + ' bonus)' : ' — keep it growing!'), 640, 77, 19, '#bbf7d0', 'center', '800');
  }

  drawHandAndHud();
  drawFloatersAndParticles();
  drawBanner();
}

function drawHandAndHud() {
  // energy orb
  var ex = 104, ey = 606;
  circle(ex, ey, 58, 'rgba(245,197,66,0.18)');
  circle(ex, ey, 50, '#713f12', PAL.gold, 4);
  text('⚡', ex, ey - 24, 24, PAL.gold, 'center', '400');
  text(G.energy + ' / ' + G.maxEnergy, ex, ey + 12, 30, '#fff', 'center', '800');
  text('ENERGY', ex, ey + 62, 14, PAL.gold, 'center', '800');

  // hand of cards
  var n = G.hand.length;
  var cardW = 172, cardH = 230, spacing = n > 5 ? Math.min(158, 760 / n) : 158;
  var startX = 640 - ((n - 1) * spacing + cardW) / 2 + 26;
  G.handRects = [];
  G.hand.forEach(function (inst, i) {
    var x = startX + i * spacing;
    var hover = mouseIn(x, 486, cardW, cardH) && G.phase === 'player';
    var y = 486 - (hover ? 26 : 0) - (G.selected === i ? 34 : 0);
    G.handRects.push({ x: x, y: y, w: cardW, h: cardH });
    drawCard(inst, x, y, cardW, cardH, {
      dim: cardDef(inst).cost > G.energy || G.phase !== 'player',
      selected: G.selected === i
    });
    addHit(x, 486 - 34, cardW, cardH + 34, 'card', i);
  });
  if (n === 0 && G.phase === 'player') {
    textShadow('Hand empty — End Turn to draw again', 666, 600, 22, PAL.cream, 'center', '700');
  }

  // piles + end turn
  drawPile(1092, 620, 'DRAW', G.drawPile.length, '#14532d');
  drawPile(1184, 620, 'DISCARD', G.discardPile.length, '#44403c');
  var canEnd = G.phase === 'player';
  var bx = 1082, by = 516, bw = 178, bh = 72;
  panel(bx, by, bw, bh, canEnd ? (mouseIn(bx, by, bw, bh) ? '#b45309' : '#92400e') : '#374151', PAL.gold, 16);
  text('END TURN', bx + bw / 2, by + 28, 25, '#fff', 'center', '800');
  text('Space / E', bx + bw / 2, by + 54, 15, 'rgba(255,255,255,0.8)', 'center', '700');
  G.endTurnRect = { x: bx, y: by, w: bw, h: bh };
  if (canEnd) addHit(bx, by, bw, bh, 'endTurn', null);
}
function drawPile(x, y, label, count, color) {
  panel(x, y, 78, 84, color, 'rgba(253,246,227,0.6)', 10);
  text('🃏', x + 39, y + 26, 26, PAL.cream, 'center', '400');
  text(String(count), x + 39, y + 54, 24, '#fff', 'center', '800');
  text(label, x + 39, y + 76, 12, 'rgba(253,246,227,0.85)', 'center', '800');
}

function drawFloatersAndParticles() {
  G.particles.forEach(function (p) {
    circle(p.x, p.y, p.r, p.color);
  });
  G.floaters.forEach(function (f) {
    ctx.save();
    ctx.globalAlpha = clamp(f.life, 0, 1);
    textShadow(f.str, f.x, f.y, f.size, f.color, 'center', '800');
    ctx.restore();
  });
}
function drawBanner() {
  if (!G.banner || frameTime > G.bannerUntil) return;
  ctx.font = '800 26px Georgia, serif';
  var w = ctx.measureText(G.banner).width + 64;
  panel(640 - w / 2, 384, w, 52, 'rgba(4,20,13,0.9)', PAL.gold, 26);
  text(G.banner, 640, 411, 26, PAL.cream, 'center', '800');
}
