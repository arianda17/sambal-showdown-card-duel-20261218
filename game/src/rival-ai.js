// game/src/rival-ai.js — Bu Rina's stall logic: plays cards she can afford,
// attacks (kill a dish if possible, else hit your stall), then ends her turn.

import { serveUnit, castSpell, attackUnit, attackStall, startPlayerTurn } from './battle.js';

export function runRivalTurnSync(state) {
  // Play affordable cards, cheapest-first into empty lanes
  let played = true;
  while (played) {
    played = false;
    for (let i = 0; i < state.rival.hand.length; i++) {
      const card = state.rival.hand[i];
      if (card.type === 'unit' && state.rival.coins >= card.cost) {
        const empty = state.rival.lanes.findIndex((u) => u === null);
        if (empty >= 0) {
          serveUnit(state, 'rival', i, empty);
          played = true;
          break;
        }
      }
      if (card.type === 'spell' && state.rival.coins >= card.cost) {
        castSpell(state, 'rival', i);
        played = true;
        break;
      }
    }
  }
  // Attack with ready units: kill a unit if possible, else hit the stall
  for (let lane = 0; lane < 3; lane++) {
    const u = state.rival.lanes[lane];
    if (!u || u.rested || u.attackedThisTurn) continue;
    let target = -1;
    let bestHp = Infinity;
    for (let tl = 0; tl < 3; tl++) {
      const v = state.you.lanes[tl];
      if (v && v.hp <= u.atk && v.hp < bestHp) { target = tl; bestHp = v.hp; }
    }
    if (target >= 0) {
      attackUnit(state, 'rival', lane, target);
    } else {
      attackStall(state, 'rival', lane);
    }
  }
  state.animating = false;
  startPlayerTurn(state);
}
