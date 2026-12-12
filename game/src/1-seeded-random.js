// THORNBOUND COVENANT — a roguelike deckbuilder about a hedge-witch climbing
// the rotting World-Tree. Plant Thorn that bursts and spreads, chain Growth
// cards in sequence, collect Seed Relics, and kill the Heartrot Titan.
//
// 1-seeded-random.js — deterministic RNG, canvas, palette, shared state,
// and the small drawing helpers every later module builds on.
'use strict';

var W = 1280, H = 720;
var cv = document.getElementById('game');
cv.width = W; cv.height = H;
var ctx = cv.getContext('2d');

var PAL = {
  deep: '#071a12', forest: '#0c2b1c', moss: '#14532d', leaf: '#22c55e',
  mint: '#86efac', gold: '#f5c542', goldDim: '#b8860b', cream: '#fdf6e3',
  parchment: '#f3e5c0', bark: '#3b2a1a', rot: '#7c2d12', blood: '#ef4444',
  violet: '#a78bfa', sky: '#7dd3fc', ink: '#12241a'
};

// ---- deterministic random: same seed, same tree, same run -----------------
function hashSeedText(text) {
  var h = 2166136261;
  for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function makeRng(seedNumber) {
  var s = seedNumber >>> 0 || 1;
  return function nextRandom() {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
var urlParams = new URLSearchParams(location.search);
var SEED_TEXT = urlParams.get('seed') || 'thornbound';
var rng = makeRng(hashSeedText(SEED_TEXT));
function randInt(lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
function randPick(list) { return list[Math.floor(rng() * list.length)]; }
function shuffleInPlace(list) {
  for (var i = list.length - 1; i > 0; i--) {
    var j = Math.floor(rng() * (i + 1));
    var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
  }
  return list;
}
function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function lerp(a, b, t) { return a + (b - a) * t; }

// A second, purely decorative RNG so fireflies never disturb gameplay rolls.
var decorRng = makeRng(hashSeedText(SEED_TEXT + ':decor'));
var FIREFLIES = [];
for (var fi = 0; fi < 70; fi++) {
  FIREFLIES.push({ x: decorRng() * W, y: decorRng() * H * 0.85, r: 1 + decorRng() * 2.4, p: decorRng() * 6.28, s: 0.4 + decorRng() });
}
var STARS = [];
for (var si = 0; si < 90; si++) STARS.push({ x: decorRng() * W, y: decorRng() * 300, r: decorRng() * 1.6 + 0.4 });

// ---- shared game state ------------------------------------------------------
var G = null;                 // the whole run; built by newRun() in module 4
var mouse = { x: -99, y: -99 };
var hitboxes = [];            // rebuilt every frame by the renderers
var frameTime = 0;            // seconds, for pulses and idle bobbing

function addHit(x, y, w, h, action, data) {
  hitboxes.push({ x: x, y: y, w: w, h: h, action: action, data: data });
}
function mouseIn(x, y, w, h) { return mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h; }

// ---- drawing helpers ---------------------------------------------------------
function rr(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(x, y, w, h, fill, stroke, radius) {
  rr(x, y, w, h, radius || 12);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(str, x, y, size, color, align, weight) {
  ctx.font = (weight || '700') + ' ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function textShadow(str, x, y, size, color, align, weight) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
  text(str, x, y, size, color, align, weight);
  ctx.restore();
}
function wrapLines(str, maxWidth, size, weight) {
  ctx.font = (weight || '600') + ' ' + size + 'px Georgia, serif';
  var words = String(str).split(' '), lines = [], line = '';
  for (var i = 0; i < words.length; i++) {
    var trial = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = words[i]; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}
function circle(x, y, r, fill, stroke, lineWidth) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth || 2; ctx.stroke(); }
}
function ellipse(x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.2832);
  ctx.fillStyle = fill; ctx.fill();
}
function hpBar(x, y, w, h, hp, maxHp, label) {
  panel(x, y, w, h, 'rgba(0,0,0,0.62)', 'rgba(253,246,227,0.55)', h / 2);
  var frac = clamp(hp / Math.max(1, maxHp), 0, 1);
  if (frac > 0) {
    rr(x + 2, y + 2, Math.max(h - 4, (w - 4) * frac), h - 4, (h - 4) / 2);
    var grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, frac > 0.35 ? '#4ade80' : '#f87171');
    grad.addColorStop(1, frac > 0.35 ? '#15803d' : '#991b1b');
    ctx.fillStyle = grad; ctx.fill();
  }
  textShadow(label, x + w / 2, y + h / 2 + 1, Math.max(13, h - 7), PAL.cream, 'center', '800');
}
function chip(x, y, label, bg, fg, size) {
  size = size || 15;
  ctx.font = '800 ' + size + 'px Georgia, serif';
  var w = ctx.measureText(label).width + 20;
  panel(x, y, w, size + 13, bg, 'rgba(0,0,0,0.45)', (size + 13) / 2);
  text(label, x + w / 2, y + (size + 13) / 2 + 1, size, fg, 'center', '800');
  return w;
}
function spawnFloater(x, y, str, color, size) {
  G.floaters.push({ x: x + (Math.random() * 36 - 18), y: y, str: str, color: color, size: size || 30, life: 1.15 });
}
function spawnBurst(x, y, color, count, speed) {
  for (var i = 0; i < count; i++) {
    var a = Math.random() * 6.283, v = (0.3 + Math.random() * 0.7) * (speed || 190);
    G.particles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: 2 + Math.random() * 4, color: color, life: 0.55 + Math.random() * 0.5 });
  }
}
function setBanner(str, seconds) { G.banner = str; G.bannerUntil = frameTime + (seconds || 1.6); }
