// game/src/battle.js — core combat logic, pure functions operating on state.
// No DOM here; only state mutations and rules.

import { cardById } from './cards.js';
import { mulberry, buildDeck, draw } from './deck.js';
import { runRivalTurnSync } from './rival-ai.js';

let nextUnitId = 1;

export function resetUnitIds() { nextUnitId = 1; }

function newUnit(card) {
  return {
    uid: nextUnitId++,
    card,
    hp: card.hp,
    atk: card.atk,
    shield: card.ability === 'CRISPY' ? 1 : 0,
    rested: true,
    attackedThisTurn: false,
  };
}

export function createState(seed) {
  const rng = mulberry(seed);
  const you = { rep: 24, coins: 0, deck: buildDeck(rng), hand: [], discard: [], lanes: [null, null, null] };
  const rival = { rep: 24, coins: 0, deck: buildDeck(rng), hand: [], discard: [], lanes: [null, null, null] };
  return {
    seed,
    rng,
    phase: 'title',
    round: 1,
    turn: 'player',
    you,
    rival,
    selected: null, // {kind: 'card', index} | {kind: 'unit', side, lane}
    mode: null,     // null | 'serve' | 'attack'
    log: [],
    stats: { served: 0, cleared: 0 },
    shot: null,
    muted: false,
    animating: false,
  };
}

export function dealStart(state) {
  draw(state.you, 4, state.rng);
  draw(state.rival, 4, state.rng);
  state.you.coins = 1;
  log(state, `Round ${state.round} — ${state.you.coins} coin.`);
}

export function canAfford(stall, cost) {
  return stall.coins >= cost;
}

export function serveUnit(state, side, handIdx, laneIdx) {
  const stall = side === 'you' ? state.you : state.rival;
  const card = stall.hand[handIdx];
  if (!card || card.type !== 'unit') return false;
  if (stall.coins < card.cost) return false;
  if (stall.lanes[laneIdx] !== null) return false;
  stall.coins -= card.cost;
  const u = newUnit(card);
  stall.lanes[laneIdx] = u;
  stall.hand.splice(handIdx, 1);
  state.stats.served++;
  log(state, `${side === 'you' ? 'You' : 'Bu Rina'} serve ${card.name} in lane ${laneIdx + 1}.`);
  if (card.ability === 'SWEET' && card.heal > 0) {
    stall.rep = Math.min(24, stall.rep + card.heal);
    log(state, `${card.name} heals ${side === 'you' ? 'your' : 'Bu Rina\'s'} stall for ${card.heal} ❤️.`);
  }
  if (card.ability === 'FRESH') {
    draw(stall, 1, state.rng);
    log(state, `${card.name} brings a fresh ingredient — draw a card.`);
  }
  return u;
}

export function castSpell(state, side, handIdx) {
  const stall = side === 'you' ? state.you : state.rival;
  const opp = side === 'you' ? state.rival : state.you;
  const card = stall.hand[handIdx];
  if (!card || card.type !== 'spell') return false;
  if (stall.coins < card.cost) return false;
  stall.coins -= card.cost;
  stall.hand.splice(handIdx, 1);
  state.stats.served++;
  if (card.ability === 'SAMBAL BOMB') {
    let hits = 0;
    for (const u of opp.lanes) {
      if (u) { takeDamage(u, 3, state, side); hits++; }
    }
    log(state, `${side === 'you' ? 'You' : 'Bu Rina'} hurls Sambal Bomb — ${hits} dish${hits !== 1 ? 'es' : ''} scorched for 3.`);
  }
  return true;
}

function takeDamage(u, amount, state, ownerSide) {
  let dealt = amount;
  if (u.shield > 0) {
    u.shield--;
    dealt = 0;
    log(state, `${ownerSide === 'you' ? 'Your' : 'Bu Rina\'s'} ${u.card.name}\'s CRISPY shield absorbs the hit!`);
  }
  u.hp -= dealt;
  if (u.hp <= 0) clearUnit(state, ownerSide, u);
  return dealt;
}

function clearUnit(state, ownerSide, u) {
  const stall = ownerSide === 'you' ? state.you : state.rival;
  for (let i = 0; i < 3; i++) {
    if (stall.lanes[i]?.uid === u.uid) {
      stall.lanes[i] = null;
      stall.discard.push(u.card);
      break;
    }
  }
  state.stats.cleared++;
  log(state, `${ownerSide === 'you' ? 'Your' : 'Bu Rina\'s'} ${u.card.name} is cleared!`);
}

export function attackUnit(state, attackerSide, attackerLane, defenderLane) {
  const atkStall = attackerSide === 'you' ? state.you : state.rival;
  const defStall = attackerSide === 'you' ? state.rival : state.you;
  const attacker = atkStall.lanes[attackerLane];
  const defender = defStall.lanes[defenderLane];
  if (!attacker || !defender) return false;
  if (attacker.rested || attacker.attackedThisTurn) return false;
  attacker.attackedThisTurn = true;
  const aDmg = attacker.atk;
  const dDmg = defender.atk;
  takeDamage(defender, aDmg, state, attackerSide);
  takeDamage(attacker, dDmg, state, attackerSide);
  log(state, `${attacker.card.name} clashes with ${defender.card.name} — ${aDmg} / ${dDmg}.`);
  checkResult(state);
  return true;
}

export function attackStall(state, attackerSide, attackerLane) {
  const atkStall = attackerSide === 'you' ? state.you : state.rival;
  const defStall = attackerSide === 'you' ? state.rival : state.you;
  const attacker = atkStall.lanes[attackerLane];
  if (!attacker) return false;
  if (attacker.rested || attacker.attackedThisTurn) return false;
  attacker.attackedThisTurn = true;
  let dmg = attacker.atk;
  if (attacker.card.ability === 'SPICY') dmg += 2;
  defStall.rep -= dmg;
  log(state, `${attacker.card.name} slams ${attackerSide === 'you' ? 'Bu Rina' : 'your'} stall for ${dmg} reputation!`);
  checkResult(state);
  return true;
}

function log(state, line) {
  state.log.push(line);
  if (state.log.length > 8) state.log.shift();
}

export function checkResult(state) {
  if (state.rival.rep <= 0) {
    state.rival.rep = 0;
    state.phase = 'win';
    log(state, 'YOU WIN — Stall of the Night!');
  } else if (state.you.rep <= 0) {
    state.you.rep = 0;
    state.phase = 'loss';
    log(state, 'YOU LOSE — Bu Rina takes the crowd.');
  }
}

export function startPlayerTurn(state) {
  state.turn = 'player';
  state.round++;
  state.you.coins = Math.min(10, state.round);
  state.rival.coins = Math.min(10, state.round);
  for (const u of state.you.lanes) if (u) { u.rested = false; u.attackedThisTurn = false; }
  for (const u of state.rival.lanes) if (u) { u.rested = false; u.attackedThisTurn = false; }
  draw(state.you, 2, state.rng);
  draw(state.rival, 2, state.rng);
  log(state, `Round ${state.round} — ${state.you.coins} coins, draw 2.`);
}

export function endPlayerTurn(state) {
  if (state.turn !== 'player' || state.animating) return;
  state.turn = 'rival';
  state.animating = true;
  runRivalTurnSync(state);
}

export function setupShotDuel(state, seed) {
  state.shot = 'duel';
  state.rng = mulberry(seed);
  state.round = 3;
  state.turn = 'player';
  state.you.rep = 17;
  state.rival.rep = 13;
  state.you.coins = 3;
  state.rival.coins = 3;
  state.phase = 'play';
  state.you.lanes = [
    newUnit(cardById('bakso-beranak')),
    newUnit(cardById('rendang-raja')),
    null,
  ];
  state.you.lanes[0].hp = 4;
  state.you.lanes[1].rested = false;
  state.rival.lanes = [
    newUnit(cardById('sate-bara')),
    newUnit(cardById('kerupuk-perisai')),
    null,
  ];
  state.rival.lanes[1].shield = 1;
  state.you.hand = [cardById('ayam-geprek-mercon'), cardById('martabak-manis'), cardById('es-teh-manis'), cardById('gado-gado-segar')].map(c => ({ ...c }));
  state.rival.hand = [cardById('nasi-padang-komplit'), cardById('ikan-bakar-jimbaran')].map(c => ({ ...c }));
  state.log = [
    'Round 3 — You have 3 coins.',
    'Bu Rina played Sate Bara.',
    'Bu Rina played Kerupuk Perisai.',
    'Your Bakso Beranak took a hit (4/6).',
    'Your turn — Rendang Raja is ready to attack!',
  ];
  state.stats = { served: 6, cleared: 2 };
}

export function setupShotWin(state, seed) {
  setupShotDuel(state, seed);
  state.shot = 'win';
  state.rival.rep = 0;
  state.phase = 'win';
  state.log = ['YOU WIN — Stall of the Night!'];
}

export function setupShotLoss(state, seed) {
  setupShotDuel(state, seed);
  state.shot = 'loss';
  state.you.rep = 0;
  state.phase = 'loss';
  state.log = ['YOU LOSE — Bu Rina takes the crowd.'];
}
