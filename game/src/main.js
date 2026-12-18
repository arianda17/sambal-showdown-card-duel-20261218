// game/src/main.js — game bootstrap, URL shot modes, and render loop.
import { createState, dealStart, resetUnitIds } from './battle.js';
import { renderAll } from './render-table.js';
import { cardById } from './cards.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = parseInt(params.get('seed') || '1', 10);

const state = createState(seed);
resetUnitIds();

// Shot modes: deterministic staged scenes for screenshots
if (shot === 'title') {
  state.phase = 'title';
  state.shot = 'title';
} else if (shot === 'duel') {
  state.shot = 'duel';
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
} else if (shot === 'win') {
  state.shot = 'win';
  state.round = 3;
  state.turn = 'player';
  state.you.rep = 17;
  state.rival.rep = 0;
  state.you.coins = 3;
  state.rival.coins = 3;
  state.phase = 'win';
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
  state.log = ['YOU WIN — Stall of the Night!'];
  state.stats = { served: 6, cleared: 2 };
} else if (shot === 'loss') {
  state.shot = 'loss';
  state.round = 3;
  state.turn = 'player';
  state.you.rep = 0;
  state.rival.rep = 13;
  state.you.coins = 3;
  state.rival.coins = 3;
  state.phase = 'loss';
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
  state.log = ['YOU LOSE — Bu Rina takes the crowd.'];
  state.stats = { served: 6, cleared: 2 };
} else {
  // Normal game start
  state.phase = 'title';
}

function newUnit(card) {
  return {
    uid: 1,
    card,
    hp: card.hp,
    atk: card.atk,
    shield: card.ability === 'CRISPY' ? 1 : 0,
    rested: true,
    attackedThisTurn: false,
  };
}

// Boot
const app = document.getElementById('app');
renderAll(state, app);
// First call builds the shell; second fills dynamic content
renderAll(state, app);

// Export for console debugging
window.__state = state;
