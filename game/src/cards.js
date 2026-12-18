// game/src/cards.js — the dish card pool of Sambal Showdown.
// Eighteen original Pasar Malam dishes, each with a cost, attack (flavour),
// health (servings), rarity, ability keyword (SPICY / SWEET / CRISPY /
// SAMBAL BOMB / FRESH) and flavour text shown on the card.

const HEAL = { 'es-teh-manis': 1, 'soto-ayam': 1, 'martabak-manis': 2, 'pisang-goreng-madu': 2, 'nasi-kuning-fiesta': 3 };

export const RARITY_BORDER = {
  common: '#e8a33d',
  uncommon: '#b8c2cc',
  rare: '#f2c94c',
  epic: '#b37fe0',
};

export const CARDS = [
  { id: 'rendang-raja', name: 'Rendang Raja', cost: 4, atk: 4, hp: 5, type: 'unit', ability: 'SPICY', heal: 0, rarity: 'rare', icon: 'rendang', text: 'SPICY — +2 damage to Bu Rina\'s stall on a direct hit.' },
  { id: 'sate-bara', name: 'Sate Bara', cost: 3, atk: 3, hp: 3, type: 'unit', ability: 'SPICY', heal: 0, rarity: 'uncommon', icon: 'sate', text: 'SPICY — +2 damage to Bu Rina\'s stall on a direct hit.' },
  { id: 'ayam-geprek-mercon', name: 'Ayam Geprek Mercon', cost: 5, atk: 6, hp: 2, type: 'unit', ability: 'SPICY', heal: 0, rarity: 'rare', icon: 'ayam', text: 'SPICY — +2 damage to Bu Rina\'s stall on a direct hit.' },
  { id: 'nasi-padang-komplit', name: 'Nasi Padang Komplit', cost: 6, atk: 5, hp: 6, type: 'unit', ability: 'SPICY', heal: 0, rarity: 'epic', icon: 'nasi', text: 'SPICY — +2 damage to Bu Rina\'s stall on a direct hit.' },
  { id: 'ikan-bakar-jimbaran', name: 'Ikan Bakar Jimbaran', cost: 4, atk: 4, hp: 4, type: 'unit', ability: 'SPICY', heal: 0, rarity: 'rare', icon: 'ikan', text: 'SPICY — +2 damage to Bu Rina\'s stall on a direct hit.' },
  { id: 'bakso-beranak', name: 'Bakso Beranak', cost: 4, atk: 2, hp: 6, type: 'unit', ability: 'CRISPY', heal: 0, rarity: 'rare', icon: 'bakso', text: 'CRISPY — shield: ignores the first damage taken.' },
  { id: 'mie-goreng-arang', name: 'Mie Goreng Arang', cost: 2, atk: 1, hp: 2, type: 'unit', ability: 'CRISPY', heal: 0, rarity: 'common', icon: 'mie', text: 'CRISPY — shield: ignores the first damage taken.' },
  { id: 'kerupuk-perisai', name: 'Kerupuk Perisai', cost: 2, atk: 0, hp: 3, type: 'unit', ability: 'CRISPY', heal: 0, rarity: 'common', icon: 'kerupuk', text: 'CRISPY — shield: ignores the first damage taken.' },
  { id: 'tempe-mendoan', name: 'Tempe Mendoan', cost: 1, atk: 1, hp: 1, type: 'unit', ability: 'CRISPY', heal: 0, rarity: 'common', icon: 'tempe', text: 'CRISPY — shield: ignores the first damage taken.' },
  { id: 'martabak-manis', name: 'Martabak Manis', cost: 4, atk: 0, hp: 4, type: 'unit', ability: 'SWEET', heal: 2, rarity: 'uncommon', icon: 'martabak', text: 'SWEET — heal 2 reputation when served.' },
  { id: 'es-teh-manis', name: 'Es Teh Manis', cost: 1, atk: 1, hp: 1, type: 'unit', ability: 'SWEET', heal: 1, rarity: 'common', icon: 'esteh', text: 'SWEET — heal 1 reputation when served.' },
  { id: 'soto-ayam', name: 'Soto Ayam', cost: 3, atk: 2, hp: 4, type: 'unit', ability: 'SWEET', heal: 1, rarity: 'common', icon: 'soto', text: 'SWEET — heal 1 reputation when served.' },
  { id: 'pisang-goreng-madu', name: 'Pisang Goreng Madu', cost: 3, atk: 2, hp: 2, type: 'unit', ability: 'SWEET', heal: 2, rarity: 'uncommon', icon: 'pisang', text: 'SWEET — heal 2 reputation when served.' },
  { id: 'nasi-kuning-fiesta', name: 'Nasi Kuning Fiesta', cost: 5, atk: 3, hp: 5, type: 'unit', ability: 'SWEET', heal: 3, rarity: 'rare', icon: 'nakuning', text: 'SWEET — heal 3 reputation when served.' },
  { id: 'gado-gado-segar', name: 'Gado-Gado Segar', cost: 3, atk: 2, hp: 3, type: 'unit', ability: 'FRESH', heal: 0, rarity: 'common', icon: 'gado', text: 'FRESH — draw a card when served.' },
  { id: 'cendol-segar', name: 'Cendol Segar', cost: 2, atk: 1, hp: 1, type: 'unit', ability: 'FRESH', heal: 0, rarity: 'common', icon: 'cendol', text: 'FRESH — draw a card when served.' },
  { id: 'bubur-ayam-hangat', name: 'Bubur Ayam Hangat', cost: 2, atk: 1, hp: 3, type: 'unit', ability: 'FRESH', heal: 0, rarity: 'common', icon: 'bubur', text: 'FRESH — draw a card when served.' },
  { id: 'sambal-bomb', name: 'Sambal Bomb', cost: 2, atk: 0, hp: 0, type: 'spell', ability: 'SAMBAL BOMB', heal: 0, rarity: 'uncommon', icon: 'sambal', text: 'SAMBAL BOMB — spell: deal 3 damage to every enemy dish.' },
];

export function cardById(id) {
  return CARDS.find((c) => c.id === id);
}
