# Thornbound Covenant

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/akuraposo/bot-roguelike-v1a/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/akuraposo/bot-roguelike-v1a/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in one static page: a hedge-witch climbs the
rotting World-Tree through eleven floors of branching rooms — battles, elites,
rest clearings, a canopy shop and strange events — to kill the Heartrot Titan.

## Signature mechanics

- **Thorn** — plant Thorn on an enemy and it bursts for damage every turn,
  fading by one. When its host dies, half the Thorn **spreads** to every
  survivor, so a well-seeded pack rots from the inside.
- **Growth chains** — Growth cards grow stronger when played in an unbroken
  sequence (+3 damage or Block per chain link), with the chain counter shown
  on screen. Breaking the sequence withers the chain.
- **Seed Relics** — nine rule-bending relics (first-turn Energy, attackers
  gain Thorn, shop discounts, …) plus four persistent Power cards.

## The run

- Branching map of 10 rows + boss; choose battle / elite / rest / shop / event
- Turn-based combat: 5-card hand, 3 Energy, draw/discard/deck counters,
  Block, Poison, Vulnerable, Weak, and big readable enemy **intents**
- 28 unique cards (Attack / Skill / Power, four rarities), 11 enemy kinds
  including two elites and the Heartrot Titan
- Rewards (pick 1 of 3), shop (buy cards/relics, prune your deck), rest
  (heal or upgrade a card), and branching events
- Deterministic runs via `?seed=` — same seed, same tree

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

Mouse + keyboard: click cards (then a target), `1`–`5` play cards,
`Space`/`E` ends the turn, `Esc` cancels. No build step, no network,
no external assets — all art is procedural canvas painting.

## Layout

- `game/` — the static game; source is split into nine numbered modules
  (`1-seeded-random.js` … `9-main-loop-input.js`) that read as an outline
- `main.ts` — copies `game/` + `screenshots/` to the output dir and writes
  `dossier.json` via the vendored `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game (first by name is the cover)
