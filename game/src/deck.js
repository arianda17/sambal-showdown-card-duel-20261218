// game/src/deck.js — shuffled dish decks for both stalls.

import { CARDS } from './cards.js';

export function mulberry(seed) {
  let s = seed >>> 0;
  if (s === 0) s = 0x1234567;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(array, rng) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export function buildDeck(rng) {
  const cards = [];
  for (const c of CARDS) {
    cards.push({ ...c });
    cards.push({ ...c });
  }
  return shuffle(cards, rng);
}

export function drawCard(stall, rng) {
  if (stall.deck.length === 0) {
    stall.deck = shuffle(stall.discard.slice(), rng);
    stall.discard = [];
    if (stall.deck.length === 0) return null;
  }
  return stall.deck.pop();
}

export function draw(stall, n, rng) {
  const drawn = [];
  for (let i = 0; i < n; i++) {
    const card = drawCard(stall, rng);
    if (!card) break;
    stall.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}
