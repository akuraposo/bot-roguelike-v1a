// 6-relics-and-rewards.js — Seed Relics that bend the rules, battle spoils,
// the canopy shop, rest clearings, and strange events on the climb.
'use strict';

var RELICS = {
  'acorn-heart': { name: 'Acorn Heart', icon: '🌰', desc: 'Heal 4 HP after each battle.' },
  'bark-plate': { name: 'Bark Plate', icon: '🛡', desc: 'Start each battle with 8 Block.' },
  'dawn-petal': { name: 'Dawn Petal', icon: '🌸', desc: '+1 Energy on the first turn of battle.' },
  'swift-seed': { name: 'Swift Seed', icon: '🍃', desc: 'Draw 1 extra card on the first turn.' },
  'elder-sap': { name: 'Elder Sap', icon: '🍯', desc: 'Start battles with +1 Strength.' },
  'briar-charm': { name: 'Briar Charm', icon: '🌿', desc: 'Attackers gain 1 Thorn.' },
  'golden-fig': { name: 'Golden Fig', icon: '🪙', desc: 'Gain 25% more gold from battles.' },
  'heartwood-core': { name: 'Heartwood Core', icon: '💚', desc: '+12 Max HP. Heal 12 now.' },
  'merchant-moss': { name: 'Merchant Moss', icon: '🧺', desc: 'Shop prices are 25% lower.' }
};
function unownedRelicIds() {
  return Object.keys(RELICS).filter(function (id) { return !hasRelic(id); });
}
function grantRelic(id) {
  if (!id || hasRelic(id)) return;
  G.relics.push(id);
  if (id === 'heartwood-core') { G.maxHp += 12; G.hp = Math.min(G.maxHp, G.hp + 12); }
  setBanner('Seed Relic: ' + RELICS[id].name, 1.6);
}

function rollBattleRewards() {
  var gold = G.enemies.reduce(function (sum, e) { return sum + e.gold; }, 0);
  if (hasRelic('golden-fig')) gold = Math.round(gold * 1.25);
  G.rewardGold = gold;
  G.gold += gold;
  if (hasRelic('acorn-heart')) G.hp = Math.min(G.maxHp, G.hp + 4);
  G.rewardCards = rollRewardCardIds(3).map(function (id) { return makeCardInstance(id); });
  G.rewardRelic = null;
  var pool = unownedRelicIds();
  if (pool.length && (G.battleKind === 'elite' || rng() < 0.22)) {
    G.rewardRelic = randPick(pool);
    grantRelic(G.rewardRelic);
  }
}
function claimRewardCard(index) {
  if (index >= 0 && G.rewardCards[index]) G.deck.push(G.rewardCards[index]);
  G.rewardCards = [];
  G.screen = 'map';
}

// ---- shop -------------------------------------------------------------------
function shopPrice(base) { return hasRelic('merchant-moss') ? Math.round(base * 0.75) : base; }
function openShop() {
  G.screen = 'shop';
  G.shopRemoved = false;
  G.pickMode = null;
  G.shopCards = rollRewardCardIds(3).map(function (id) {
    var rarity = CARD_BY_ID[id].rarity;
    return { inst: makeCardInstance(id), price: shopPrice(rarity === 'Rare' ? 150 : rarity === 'Uncommon' ? 95 : 55), sold: false };
  });
  var pool = unownedRelicIds();
  G.shopRelic = pool.length ? { id: randPick(pool), price: shopPrice(140), sold: false } : null;
}
function buyShopCard(index) {
  var item = G.shopCards[index];
  if (!item || item.sold || G.gold < item.price) { setBanner('Not enough gold', 0.9); return; }
  G.gold -= item.price; item.sold = true;
  G.deck.push(item.inst);
  setBanner('Added ' + cardName(item.inst) + ' to your deck', 1.2);
}
function buyShopRelic() {
  var item = G.shopRelic;
  if (!item || item.sold || G.gold < item.price) { setBanner('Not enough gold', 0.9); return; }
  G.gold -= item.price; item.sold = true;
  grantRelic(item.id);
}
function removeDeckCard(deckIndex) {
  var price = shopPrice(75);
  if (G.shopRemoved || G.gold < price || !G.deck[deckIndex]) return;
  G.gold -= price; G.shopRemoved = true;
  var removed = G.deck.splice(deckIndex, 1)[0];
  G.pickMode = null;
  setBanner('Pruned ' + cardName(removed) + ' from your deck', 1.2);
}

// ---- rest -------------------------------------------------------------------
function openRest() { G.screen = 'rest'; G.pickMode = null; }
function restHeal() {
  var amount = Math.round(G.maxHp * 0.3);
  G.hp = Math.min(G.maxHp, G.hp + amount);
  G.screen = 'map';
}
function restUpgrade(deckIndex) {
  var inst = G.deck[deckIndex];
  if (!inst || inst.up) return;
  inst.up = true;
  G.pickMode = null;
  G.screen = 'map';
}

// ---- events -------------------------------------------------------------------
var EVENTS = [
  { title: 'The Whispering Hollow', art: 'hollow',
    body: 'A hollow in the trunk breathes your name. Inside: a warm seed, humming like a struck bell. The bark around it is scarred by older hands.',
    choices: [
      { label: 'Take the seed  (gain a random Seed Relic)', apply: function () {
          var pool = unownedRelicIds();
          if (pool.length) { var id = randPick(pool); grantRelic(id); return 'The seed roots in your satchel: ' + RELICS[id].name + '.'; }
          G.gold += 60; return 'No seed — only a purse of 60 gold left by someone who climbed before you.';
        } },
      { label: 'Offer blood  (lose 8 HP, upgrade a random card)', apply: function () {
          G.hp = Math.max(1, G.hp - 8);
          var plain = G.deck.filter(function (c) { return !c.up; });
          if (plain.length) { var c = randPick(plain); c.up = true; return 'The hollow drinks. ' + cardName(c) + ' grows stronger.'; }
          return 'The hollow drinks, and gives nothing back.';
        } },
      { label: 'Walk on  (heal 6 HP)', apply: function () {
          G.hp = Math.min(G.maxHp, G.hp + 6); return 'You leave the whisper behind and breathe easier.';
        } }
    ] },
  { title: 'Fallen Canopy Knight', art: 'knight',
    body: 'A knight of the old covenant lies tangled in roots, armour split by a single thorn. His pack still holds a card case and a heavy purse.',
    choices: [
      { label: 'Take the card case  (gain a random Uncommon/Rare card)', apply: function () {
          var ids = rollRewardCardIds(3).filter(function (id) { return CARD_BY_ID[id].rarity !== 'Common'; });
          var id = ids.length ? ids[0] : rollRewardCardIds(1)[0];
          G.deck.push(makeCardInstance(id));
          return 'You add ' + CARD_BY_ID[id].name + ' to your deck. He would have wanted it used.';
        } },
      { label: 'Take the purse  (gain 80 gold)', apply: function () {
          G.gold += 80; return 'Eighty gold, still warm from the sun through the leaves.';
        } },
      { label: 'Bury him  (heal 12 HP)', apply: function () {
          G.hp = Math.min(G.maxHp, G.hp + 12); return 'The roots accept him gently. So does your heart.';
        } }
    ] },
  { title: 'The Rot Market', art: 'market',
    body: 'A moth in a waistcoat sells bottled moonlight from a stall of woven vines. "One sip," she says, "and the tree forgets your wounds. Mostly."',
    choices: [
      { label: 'Drink the moonlight  (pay 30 gold, heal 18 HP)', apply: function () {
          if (G.gold < 30) return 'The moth clicks her tongue. "No coin, no moonlight."';
          G.gold -= 30; G.hp = Math.min(G.maxHp, G.hp + 18);
          return 'It tastes of rain and starlight. Your wounds close.';
        } },
      { label: 'Trade a memory  (remove a random card, gain 50 gold)', apply: function () {
          if (G.deck.length > 5) { var gone = G.deck.splice(randInt(0, G.deck.length - 1), 1)[0];
            G.gold += 50; return 'She bottles the memory of ' + cardName(gone) + ' and pays you 50 gold.'; }
          return '"Too few memories to spare," she sighs.';
        } },
      { label: 'Decline politely', apply: function () { return 'She bows. The stall folds into the leaves.'; } }
    ] }
];
function openEvent() {
  G.screen = 'event';
  G.eventData = randPick(EVENTS);
  G.eventResult = '';
}
function chooseEvent(index) {
  if (!G.eventData || G.eventResult) return;
  G.eventResult = G.eventData.choices[index].apply();
}

// ---- travelling ---------------------------------------------------------------
function travelToNode(node) {
  node.visited = true;
  G.currentNode = node;
  G.pathTaken.push(node);
  G.floor = node.row + 1;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startBattle(node.type);
  else if (node.type === 'shop') openShop();
  else if (node.type === 'rest') openRest();
  else if (node.type === 'event') openEvent();
}
