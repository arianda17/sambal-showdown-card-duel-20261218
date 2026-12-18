// game/src/render-table.js — assembles the full table: HUD, lanes, hands, log, overlays.

import { cardEl, unitEl, cardBackEl } from './render-cards.js';
import { iconSVG } from './icons.js';
import { playSfx, initAudio } from './audio.js';
import { animatePlay, animateAttack, floatDamage, shakeScreen, flashHealth, pulseGlow, stopPulse } from './animations.js';

let selectedHandIdx = null;
let selectedLane = null;
let attackFrom = null; // {side, lane}
let handRectCache = null;

export function renderAll(state, root) {
  // First paint: if no #table exists, build the static shell once.
  if (!document.getElementById('table')) {
    buildShell(root, state);
    return; // shell built; next call will fill dynamic parts
  }
  updateHUD(state);
  updateLanes(state);
  updateHands(state);
  updateLog(state);
  updateOverlays(state);
  updateEndTurn(state);
}

function buildShell(root, state) {
  root.innerHTML = `
    <div id="table">
      <div class="sky">
        <div class="lanterns" aria-hidden="true"></div>
        <div class="awnings">
          <div class="awning left"></div>
          <div class="awning right"></div>
        </div>
      </div>
      <div class="table-surface"></div>
      <div class="hud">
        <div class="stall-info rival-stall">
          <div class="portrait" aria-label="Bu Rina">${portraitSVG('rina')}</div>
          <div class="rep"><span class="icon">⭐</span><span class="label">BU RINA</span><span class="value" id="rival-rep">24</span></div>
        </div>
        <div class="center-hud">
          <div class="round" id="round">Round 1</div>
          <div class="turn" id="turn">Your Turn</div>
        </div>
        <div class="stall-info you-stall">
          <div class="rep"><span class="label">YOU</span><span class="value" id="you_rep">24</span><span class="icon">⭐</span></div>
          <div class="portrait" aria-label="You">${portraitSVG('you')}</div>
        </div>
      </div>
      <div class="resources">
        <div class="coins" id="coins">🪙 <span id="coin_val">1</span>/10</div>
        <div class="deck-info">
          <span id="you_deck">🂠 28</span>
          <span id="you_discard">🃏 0</span>
        </div>
      </div>
      <div class="board">
        <div class="hand rival-hand" id="rival_hand"></div>
        <div class="lanes rival-lanes" id="rival_lanes">
          <div class="lane empty-slot" data-side="rival" data-lane="0"></div>
          <div class="lane empty-slot" data-side="rival" data-lane="1"></div>
          <div class="lane empty-slot" data-side="rival" data-lane="2"></div>
        </div>
        <div class="lanes you-lanes" id="you_lanes">
          <div class="lane empty-slot" data-side="you" data-lane="0"></div>
          <div class="lane empty-slot" data-side="you" data-lane="1"></div>
          <div class="lane empty-slot" data-side="you" data-lane="2"></div>
        </div>
        <div class="hand you-hand" id="you_hand"></div>
      </div>
      <div class="steam" aria-hidden="true"></div>
      <div class="log-panel" id="log"></div>
      <button id="end_turn" class="end-turn-btn" aria-label="End Turn">End Turn</button>
    </div>
    <div id="overlays">
      <div id="screen_title" class="screen">
        <h1>SAMBAL SHOWDOWN</h1>
        <p class="subtitle">Pasar Malam Card Duel</p>
        <div class="fanned-cards" id="fanned_cards"></div>
        <div class="portraits">
          ${portraitSVG('you', true)}
          ${portraitSVG('rina', true)}
        </div>
        <div class="howto">
          <h3>How to Play</h3>
          <ol>
            <li>Play dishes (units) into your 3 lanes — costs coins.</li>
            <li>Units attack next turn: click yours, then an enemy or Bu Rina.</li>
            <li>SPICY hits Bu Rina harder, SWEET heals, CRISPY shields once, FRESH draws.</li>
            <li>Reduce Bu Rina to 0 reputation to win!</li>
          </ol>
        </div>
        <button id="start_duel" class="big-btn">Start Duel</button>
      </div>
      <div id="screen_win" class="screen">
        <h2>YOU WIN — Stall of the Night! 🎉</h2>
        <div class="stats" id="win_stats"></div>
        <button id="play_again" class="big-btn">Play Again</button>
        <div class="confetti" aria-hidden="true"></div>
      </div>
      <div id="screen_loss" class="screen">
        <h2>YOU LOSE — Bu Rina takes the crowd 😔</h2>
        <div class="stats" id="loss_stats"></div>
        <button id="try_again" class="big-btn">Try Again</button>
      </div>
      <div id="screen_help" class="screen help-overlay">
        <h3>Controls</h3>
        <ul>
          <li><kbd>1–7</kbd> Select hand card</li>
          <li><kbd>Q/W/E</kbd> Choose lane (Left/Center/Right)</li>
          <li><kbd>Space/Enter</kbd> End Turn</li>
          <li><kbd>H</kbd> Toggle Help</li>
          <li><kbd>M</kbd> Toggle Sound</li>
          <li><kbd>Esc</kbd> Cancel selection</li>
        </ul>
        <button id="close_help" class="btn">Close</button>
      </div>
    </div>
  `;

  // Wire static buttons
  document.getElementById('start_duel').onclick = () => startGame(state);
  document.getElementById('play_again').onclick = () => startGame(state);
  document.getElementById('try_again').onclick = () => startGame(state);
  document.getElementById('end_turn').onclick = () => {
    if (state.turn === 'player' && !state.animating && state.phase === 'play') {
      import('./battle.js').then(m => m.endPlayerTurn(state));
    }
  };
  document.getElementById('close_help').onclick = () => toggleHelp(state);

  // Fan title cards (full names, readable)
  const fanned = document.getElementById('fanned_cards');
  const sampleIds = ['rendang-raja', 'sate-bara', 'bakso-beranak', 'martabak-manis', 'sambal-bomb', 'nasi-padang-komplit'];
  Promise.all([import('./cards.js'), import('./render-cards.js')]).then(([cd, rc]) => {
    for (const id of sampleIds) {
      const c = cd.cardById(id);
      if (!c) continue;
      // Build a full-size card but at readable title-fan scale via transform
      const el = rc.cardEl(c, { interactive: false });
      el.style.transform = `rotate(${Math.random() * 20 - 10}deg)`;
      el.style.transformOrigin = 'center bottom';
      el.style.width = '110px';
      el.style.height = '164px';
      el.style.fontSize = '12px';
      fanned.appendChild(el);
    }
  });

  // Initialize audio on first interaction
  document.body.addEventListener('click', initAudio, { once: true });
  document.body.addEventListener('keydown', (e) => handleKey(e, state));
}

function portraitSVG(who, large = false) {
  const s = large ? 80 : 48;
  if (who === 'you') {
    return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" class="portrait-svg"><circle cx="16" cy="12" r="6" fill="#e8a33d"/><ellipse cx="16" cy="28" rx="10" ry="6" fill="#d97b2d"/></svg>`;
  }
  return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" class="portrait-svg"><circle cx="16" cy="12" r="6" fill="#b37fe0"/><ellipse cx="16" cy="28" rx="10" ry="6" fill="#8a5fc0"/><circle cx="13" cy="11" r="1.5" fill="#fff"/><circle cx="19" cy="11" r="1.5" fill="#fff"/></svg>`;
}

function startGame(state) {
  Promise.all([import('./battle.js'), import('./deck.js')]).then(([m, d]) => {
    state.phase = 'play';
    state.round = 1;
    state.turn = 'player';
    state.you.rep = 24;
    state.rival.rep = 24;
    state.you.coins = 1;
    state.rival.coins = 1;
    state.you.lanes = [null, null, null];
    state.rival.lanes = [null, null, null];
    state.you.hand = [];
    state.rival.hand = [];
    state.you.discard = [];
    state.rival.discard = [];
    state.you.deck = d.buildDeck(state.rng);
    state.rival.deck = d.buildDeck(state.rng);
    m.dealStart(state);
    m.resetUnitIds();
    state.stats = { served: 0, cleared: 0 };
    state.log = ['Welcome to Sambal Showdown! Round 1 — 1 coin.'];
    selectedHandIdx = null;
    selectedLane = null;
    attackFrom = null;
    const root = document.getElementById('app');
    renderAll(state, root);
    renderAll(state, root); // second pass populates shell after build
  }).catch(err => {
    console.error('startGame error:', err);
  });
}

function toggleHelp(state) {
  const el = document.getElementById('screen_help');
  el.classList.toggle('show');
}

function handleKey(e, state) {
  if (e.key === 'h' || e.key === 'H') { e.preventDefault(); toggleHelp(state); return; }
  if (e.key === 'm' || e.key === 'M') { e.preventDefault(); import('./audio.js').then(a => a.toggleMute()); return; }
  if (e.key === 'Escape') { cancelSelection(); return; }
  if (state.phase !== 'play' || state.turn !== 'player' || state.animating) return;

  const num = parseInt(e.key, 10);
  if (num >= 1 && num <= 7) { e.preventDefault(); selectHand(num - 1, state); return; }
  if (['q', 'Q', 'w', 'W', 'e', 'E'].includes(e.key)) {
    e.preventDefault();
    const lane = 'qQ'.includes(e.key) ? 0 : 'wW'.includes(e.key) ? 1 : 2;
    if (selectedHandIdx !== null && state.mode === 'serve') serveCard(lane, state);
    else if (attackFrom && state.mode === 'attack') attackTarget(lane, state);
    return;
  }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); document.getElementById('end_turn')?.click(); return; }
}

function cancelSelection() {
  selectedHandIdx = null;
  selectedLane = null;
  attackFrom = null;
  handRectCache = null;
  document.querySelectorAll('.card.selected, .lane.highlight, .unit.selected').forEach(el => {
    el.classList.remove('selected', 'highlight');
  });
  document.body.classList.remove('serve-mode', 'attack-mode');
}

function selectHand(idx, state) {
  const hand = state.you.hand;
  if (idx >= hand.length) return;
  const card = hand[idx];
  cancelSelection();
  selectedHandIdx = idx;
  const el = document.querySelector(`#you_hand .card[data-card-id="${card.id}"]`);
  if (el) {
    el.classList.add('selected');
    handRectCache = el.getBoundingClientRect();
  }
  if (card.type === 'spell') {
    // Cast immediately
    import('./battle.js').then(m => {
      if (m.castSpell(state, 'you', idx)) {
        playSfx('clink');
        renderAll(state, document.getElementById('app'));
      }
    });
    selectedHandIdx = null;
    handRectCache = null;
  } else {
    state.mode = 'serve';
    document.body.classList.add('serve-mode');
    document.querySelectorAll('#you_lanes .lane:empty').forEach((l, i) => l.classList.add('highlight'));
  }
}

function serveCard(laneIdx, state) {
  if (selectedHandIdx === null) return;
  import('./battle.js').then(m => {
    const u = m.serveUnit(state, 'you', selectedHandIdx, laneIdx);
    if (u) {
      playSfx('clink');
      // animate from hand to lane
      const laneEl = document.querySelector(`#you_lanes .lane[data-lane="${laneIdx}"]`);
      if (laneEl && handRectCache) {
        requestAnimationFrame(() => {
          const cardEl = laneEl.querySelector('.card');
          if (cardEl) animatePlay(cardEl, handRectCache, cardEl.getBoundingClientRect());
        });
      }
    }
    cancelSelection();
    renderAll(state, document.getElementById('app'));
  });
}

function updateHUD(state) {
  document.getElementById('you_rep').textContent = state.you.rep;
  document.getElementById('rival-rep').textContent = state.rival.rep;
  document.getElementById('round').textContent = `Round ${state.round}`;
  document.getElementById('turn').textContent = state.turn === 'player' ? 'Your Turn' : "Bu Rina's Turn";
  document.getElementById('coin_val').textContent = state.you.coins;
  document.getElementById('you_deck').textContent = `🂠 ${state.you.deck.length}`;
  document.getElementById('you_discard').textContent = `🃏 ${state.you.discard.length}`;
}

function updateLanes(state) {
  const rivalLanes = document.getElementById('rival_lanes');
  const youLanes = document.getElementById('you_lanes');
  for (let i = 0; i < 3; i++) {
    const rLane = rivalLanes.children[i];
    const yLane = youLanes.children[i];
    rLane.innerHTML = '';
    yLane.innerHTML = '';
    const rUnit = state.rival.lanes[i];
    const yUnit = state.you.lanes[i];
    if (rUnit) {
      const el = unitEl(rUnit, { compact: true });
      // rival units are not clickable by player for attack-from
      rLane.appendChild(el);
    }
    if (yUnit) {
      const el = unitEl(yUnit, { compact: true });
      // click your unit to start attack
      if (!yUnit.rested && !yUnit.attackedThisTurn && state.turn === 'player' && !state.animating && state.phase === 'play') {
        el.style.cursor = 'pointer';
        el.onclick = (e) => { e.stopPropagation(); attackFromUnit('you', i, state); };
      }
      yLane.appendChild(el);
    }
    // click lane to serve (when in serve mode) or attack target
    yLane.onclick = (e) => {
      if (e.target.closest('.card')) return;
      if (selectedHandIdx !== null && state.mode === 'serve') serveCard(i, state);
      else if (attackFrom && state.mode === 'attack') attackTarget(i, state);
    };
    rLane.onclick = () => {
      if (attackFrom && state.mode === 'attack') attackTarget(i, state);
    };
  }
  // Rival portrait click for direct attack
  const rivalPortrait = document.querySelector('.rival-stall .portrait');
  if (rivalPortrait) {
    rivalPortrait.onclick = () => {
      if (attackFrom && state.mode === 'attack') attackTarget('stall', state);
    };
  }
}

function updateHands(state) {
  const youHand = document.getElementById('you_hand');
  youHand.innerHTML = '';
  for (let i = 0; i < state.you.hand.length; i++) {
    const card = state.you.hand[i];
    const el = cardEl(card, { interactive: true, selected: i === selectedHandIdx });
    el.onclick = () => selectHand(i, state);
    youHand.appendChild(el);
  }
  const rivalHand = document.getElementById('rival_hand');
  rivalHand.innerHTML = '';
  if (state.rival.hand.length > 0) {
    const wrapper = document.createElement('div');
    wrapper.className = 'rival-hand-row';
    wrapper.style.display = 'flex';
    wrapper.style.alignItems = 'center';
    wrapper.style.gap = '6px';
    // Label
    const label = document.createElement('span');
    label.className = 'rival-hand-label';
    label.textContent = `Bu Rina's hand:`;
    label.style.font = 'bold 11px/1 system-ui';
    label.style.color = '#e2e8f0';
    label.style.textShadow = '0 1px 2px rgba(0,0,0,0.6)';
    wrapper.appendChild(label);
    // Small card-backs
    for (let i = 0; i < state.rival.hand.length; i++) {
      const back = document.createElement('div');
      back.className = 'rival-card-back';
      back.style.width = '52px';
      back.style.height = '72px';
      back.style.borderRadius = '10px';
      back.style.background = '#1e293b';
      back.style.border = '2px solid #f2c94c';
      back.style.position = 'relative';
      back.style.display = 'flex';
      back.style.flexDirection = 'column';
      back.style.alignItems = 'center';
      back.style.justifyContent = 'center';
      back.innerHTML = `
        <svg viewBox="0 0 32 32" class="pasar-icon" style="width:20px;height:20px;color:#f2c94c;opacity:0.7">
          <path d="M8 6 L24 6 L24 26 L8 26 Z" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <circle cx="16" cy="16" r="5" fill="currentColor" opacity="0.3"/>
        </svg>
      `;
      wrapper.appendChild(back);
    }
    rivalHand.appendChild(wrapper);
  }
}

function updateLog(state) {
  const logEl = document.getElementById('log');
  logEl.innerHTML = state.log.map(l => `<div>${l}</div>`).join('');
  logEl.scrollTop = logEl.scrollHeight;
}

function updateOverlays(state) {
  const title = document.getElementById('screen_title');
  const win = document.getElementById('screen_win');
  const loss = document.getElementById('screen_loss');
  const log = document.getElementById('log');
  const playing = state.phase === 'play';
  title.classList.toggle('show', state.phase === 'title' || state.shot === 'title');
  win.classList.toggle('show', state.phase === 'win' || state.shot === 'win');
  loss.classList.toggle('show', state.phase === 'loss' || state.shot === 'loss');
  log.classList.toggle('hidden', !playing);

  if (state.phase === 'win' || state.shot === 'win') {
    document.getElementById('win_stats').innerHTML = `
      <p>Final Reputation: You ${state.you.rep} ⭐ — Bu Rina ${state.rival.rep} ⭐</p>
      <p>Rounds: ${state.round}</p>
      <p>Dishes Served: ${state.stats.served} &nbsp;|&nbsp; Dishes Cleared: ${state.stats.cleared}</p>
    `;
  }
  if (state.phase === 'loss' || state.shot === 'loss') {
    document.getElementById('loss_stats').innerHTML = `
      <p>Final Reputation: You ${state.you.rep} ⭐ — Bu Rina ${state.rival.rep} ⭐</p>
      <p>Rounds: ${state.round}</p>
      <p>Dishes Served: ${state.stats.served} &nbsp;|&nbsp; Dishes Cleared: ${state.stats.cleared}</p>
    `;
  }
}

function updateEndTurn(state) {
  const btn = document.getElementById('end_turn');
  btn.disabled = state.turn !== 'player' || state.animating || state.phase !== 'play';
  btn.style.opacity = btn.disabled ? '0.5' : '1';
}

export function attackFromUnit(side, lane, state) {
  if (side !== 'you') return;
  const unit = state.you.lanes[lane];
  if (!unit || unit.rested || unit.attackedThisTurn) return;
  cancelSelection();
  attackFrom = { side, lane };
  state.mode = 'attack';
  document.body.classList.add('attack-mode');
  document.querySelectorAll('#you_lanes .lane[data-lane] .card').forEach((c, i) => {
    if (i !== lane) c.classList.add('dimmed');
  });
  document.querySelectorAll('#rival_lanes .lane:has(.card), #rival_lanes .lane').forEach((l, i) => {
    l.classList.add('target-highlight');
  });
  // Also highlight rival portrait
  document.querySelector('.rival-stall .portrait').classList.add('target-highlight');
}

export function attackTarget(targetLane, state) {
  if (!attackFrom) return;
  import('./battle.js').then(m => {
    const atkLane = attackFrom.lane;
    const u = state.you.lanes[atkLane];
    if (!u) return;
    let ok = false;
    if (targetLane === 'stall') {
      ok = m.attackStall(state, 'you', atkLane);
      if (ok) {
        playSfx('sizzle');
        const attackerEl = document.querySelector(`#you_lanes .lane[data-lane="${atkLane}"] .card`);
        const portraitEl = document.querySelector('.rival-stall .portrait');
        if (attackerEl && portraitEl) animateAttack(attackerEl, portraitEl.getBoundingClientRect());
        shakeScreen(document.getElementById('table'));
      }
    } else {
      const targetUnit = state.rival.lanes[targetLane];
      if (targetUnit) {
        ok = m.attackUnit(state, 'you', atkLane, targetLane);
        if (ok) {
          playSfx('sizzle');
          const attackerEl = document.querySelector(`#you_lanes .lane[data-lane="${atkLane}"] .card`);
          const targetEl = document.querySelector(`#rival_lanes .lane[data-lane="${targetLane}"] .card`);
          if (attackerEl && targetEl) animateAttack(attackerEl, targetEl.getBoundingClientRect());
          if (state.rival.rep <= 0) shakeScreen(document.getElementById('table'));
        }
      }
    }
    if (ok) {
      const hpBadge = document.querySelector(`#you_lanes .lane[data-lane="${atkLane}"] .badge.hp`);
      if (hpBadge) flashHealth(hpBadge);
    }
    attackFrom = null;
    state.mode = null;
    document.body.classList.remove('attack-mode');
    document.querySelectorAll('.dimmed, .target-highlight').forEach(el => el.classList.remove('dimmed', 'target-highlight'));
    renderAll(state, document.getElementById('app'));
  });
}
