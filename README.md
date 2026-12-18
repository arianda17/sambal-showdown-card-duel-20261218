# Sambal Showdown — Pasar Malam Card Duel

A turn-based card battler set at an Indonesian night market. Your food stall duels against the rival stall **Warung Bu Rina** for the night's crowd. Each dish card you serve has a cost, flavour (attack) and servings (health); serve them to your three lanes, then attack Bu Rina's dishes or her stall directly. Win by cutting Bu Rina's reputation to zero.

## How to Play

1. Each stall starts at 24 reputation. You draw 4 cards; the rival's hand stays face-down with a count.
2. Energy: you gain coins each round (round N = N coins, cap 10); playing a dish costs its coin cost. Click a hand card, then click one of your 3 lanes to serve it there. Keyboard: 1–7 select hand card, Q/W/E choose lane, Space/Enter end turn.
3. A served dish can attack once per turn starting the turn after it is served (shown as RESTING). Click your dish, then click an enemy dish or the rival stall portrait to attack. Dishes deal their attack simultaneously; a dish at 0 health is cleared (discard pile grows). Attacking the stall directly reduces its reputation.
4. Abilities: SPICY (+2 to the rival stall on a direct hit), SWEET (heal when served), CRISPY (shield: ignores first damage), FRESH (draw a card when served), SAMBAL BOMB (spell: damage all enemy dishes). Spell cards need no lane — click to cast.
5. Rival AI: after you end turn, Bu Rina plays cards she can afford into her lanes, uses abilities, and attacks with simple sensible targeting (kill a dish if possible, else hit your stall), with a battle log line for every action. The log panel shows recent actions in plain English.
6. Win screen when Bu Rina hits 0: big "YOU WIN — Stall of the Night!" banner, final reputation, rounds, dishes served/cleared stats, Play Again button, confetti lanterns. Loss screen when yours hits 0: "YOU LOSE — Bu Rina takes the crowd", same stats, Try Again button. Both screens keep the table and hands visible behind the banner.
7. Title screen: huge "SAMBAL SHOWDOWN", subtitle "Pasar Malam Card Duel", fanned sample cards, both stall portraits, How to play panel with rules in 4 short lines, Start Duel button. Pause/help overlay during play (H key) and mute toggle (M).

## Run

- Dev server: `node serve.ts` then open http://localhost:8080
- Build for make.fun: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

## Badges

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

[![rank](https://make.fun/badge/best-card-game-20261218-0000/arianda17/sambal-showdown-card-duel-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

[![reward](https://make.fun/badge/best-card-game-20261218-0000/arianda17/sambal-showdown-card-duel-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

## Notes

Offline static files, no network requests, no external assets or fonts. All art is CSS/procedural (gradients, patterns, inline SVG icons), all sound is procedural WebAudio. Layout: `game/index.html`, `game/style.css`, and the modules under `game/src/` (cards, deck, battle, rival-ai, render-table, render-cards, animations, audio, main). Shots: `screenshots/` and `shots.json`.
