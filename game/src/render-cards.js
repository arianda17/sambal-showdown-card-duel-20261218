// game/src/render-cards.js — DOM construction for cards (hand, lane units, backs).
// Returns fully-built elements with inline SVG icons and readable stats.

import { iconSVG } from './icons.js';
import { RARITY_BORDER } from './cards.js';

export function cardEl(card, { interactive = true, compact = false, faceUp = true, selectable = false, selected = false, resting = false, attacked = false, shield = 0, hp, atk } = {}) {
  const el = document.createElement('div');
  el.className = `card ${compact ? 'compact' : ''} ${resting ? 'resting' : ''} ${attacked ? 'attacked' : ''} ${shield > 0 ? 'shielded' : ''}`;
  if (!faceUp) { el.classList.add('back'); }
  if (selected) el.classList.add('selected');
  el.dataset.cardId = card.id;
  const border = RARITY_BORDER[card.rarity] || RARITY_BORDER.common;
  el.style.setProperty('--rarity', border);

  if (!faceUp) {
    el.innerHTML = `
      <div class="card-back">
        <svg viewBox="0 0 32 32" class="pasar-icon"><path d="M8 6 L24 6 L24 26 L8 26 Z" fill="none" stroke="var(--rarity)" stroke-width="2"/><circle cx="16" cy="16" r="5" fill="var(--rarity)" opacity="0.3"/></svg>
        <span class="badge cost">${card.cost}</span>
      </div>`;
    return el;
  }

  const svgs = iconSVG(card.icon);
  const abilityChip = card.ability ? `<span class="ability-tag ${card.ability.toLowerCase()}">${card.ability}</span>` : '';

  el.innerHTML = `
    <span class="badge cost">${card.cost}</span>
    <div class="card-name">${card.name}</div>
    <div class="card-icon">${svgs}</div>
    <div class="card-text">${card.text}</div>
    <div class="stats">
      <span class="badge atk" title="Flavour">${atk ?? card.atk}</span>
      <span class="badge hp" title="Servings">${hp ?? card.hp}</span>
    </div>
    ${abilityChip}
  `;
  return el;
}

export function unitEl(unit, { interactive = true, compact = false, selected = false, resting = false, attacked = false } = {}) {
  const card = unit.card;
  const el = cardEl(card, {
    interactive,
    compact,
    faceUp: true,
    selected,
    resting: resting || unit.rested,
    attacked: attacked || unit.attackedThisTurn,
    shield: unit.shield,
    hp: unit.hp,
    atk: unit.atk,
  });
  el.dataset.unitUid = unit.uid;
  // HP bar visual
  const hpRatio = Math.max(0, unit.hp / card.hp);
  el.style.setProperty('--hp-ratio', hpRatio);
  if (unit.rested) {
    const tag = document.createElement('span');
    tag.className = 'resting-tag';
    tag.textContent = 'RESTING';
    el.appendChild(tag);
  }
  if (unit.attackedThisTurn) {
    const tag = document.createElement('span');
    tag.className = 'attacked-tag';
    tag.textContent = '⚔';
    tag.title = 'Already attacked this turn';
    el.appendChild(tag);
  }
  return el;
}

export function cardBackEl(count = 1) {
  const el = document.createElement('div');
  el.className = 'card-back-wrapper';
  el.innerHTML = `
    <div class="card back">
      <div class="card-back">
        <svg viewBox="0 0 32 32" class="pasar-icon"><path d="M8 6 L24 6 L24 26 L8 26 Z" fill="none" stroke="#f2c94c" stroke-width="2"/><circle cx="16" cy="16" r="5" fill="#f2c94c" opacity="0.3"/></svg>
        <span class="badge cost">?</span>
      </div>
    </div>
    ${count > 1 ? `<span class="count-badge">${count}</span>` : ''}
  `;
  return el;
}
