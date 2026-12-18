// game/src/animations.js — fast, non-blocking DOM animations using Web Animations API.
// All durations kept under 600ms so the game never feels stuck.

export function animatePlay(cardEl, fromRect, toRect) {
  if (!cardEl) return;
  const dx = fromRect.left - toRect.left;
  const dy = fromRect.top - toRect.top;
  const dr = (fromRect.width / toRect.width - 1) * 100;
  cardEl.style.transformOrigin = 'center center';
  cardEl.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${1 + dr / 100})`, opacity: 0.2 },
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
    ],
    { duration: 350, easing: 'cubic-bezier(0.2,0.8,0.2,1)', fill: 'forwards' }
  );
}

export function animateAttack(attackerEl, targetRect) {
  if (!attackerEl) return;
  const attackerRect = attackerEl.getBoundingClientRect();
  const dx = targetRect.left - attackerRect.left;
  const dy = targetRect.top - attackerRect.top;
  attackerEl.animate(
    [
      { transform: 'translate(0,0) scale(1)', offset: 0 },
      { transform: `translate(${dx * 0.7}px, ${dy * 0.7}px) scale(1.15)`, offset: 0.35 },
      { transform: 'translate(0,0) scale(1)', offset: 1 },
    ],
    { duration: 300, easing: 'cubic-bezier(0.2,0.8,0.2,1)' }
  );
}

export function floatDamage(targetEl, text, color = '#ef4444') {
  const container = document.getElementById('table');
  if (!container || !targetEl) return;
  const rect = targetEl.getBoundingClientRect();
  const tbl = container.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'damage-pop';
  el.textContent = text;
  el.style.cssText = `
    position: absolute;
    left: ${rect.left - tbl.left + rect.width / 2}px;
    top: ${rect.top - tbl.top}px;
    transform: translate(-50%, 0);
    font: bold 18px/1 system-ui, sans-serif;
    color: ${color};
    text-shadow: 0 0 4px #000, 0 0 8px #000;
    pointer-events: none;
    z-index: 100;
  `;
  container.appendChild(el);
  el.animate(
    [
      { transform: 'translate(-50%, 0) scale(1)', opacity: 1 },
      { transform: 'translate(-50%, -40px) scale(1.3)', opacity: 0 },
    ],
    { duration: 700, easing: 'cubic-bezier(0.2,0.8,0.2,1)' }
  );
  setTimeout(() => el.remove(), 720);
}

export function shakeScreen(tableEl) {
  if (!tableEl) return;
  tableEl.animate(
    [
      { transform: 'translateX(0)' },
      { transform: 'translateX(-6px)' },
      { transform: 'translateX(5px)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(3px)' },
      { transform: 'translateX(0)' },
    ],
    { duration: 350, easing: 'linear' }
  );
}

export function flashHealth(badgeEl, color = '#ef4444') {
  if (!badgeEl) return;
  const orig = badgeEl.style.backgroundColor;
  badgeEl.animate(
    [
      { backgroundColor: color, boxShadow: `0 0 8px ${color}` },
      { backgroundColor: orig || '#2a7a2a', boxShadow: 'none' },
    ],
    { duration: 200, easing: 'ease-out', iterations: 2, direction: 'alternate' }
  );
}

export function pulseGlow(el, color = '#f2c94c') {
  if (!el) return;
  el.animate(
    [
      { boxShadow: `0 0 0 ${color}` },
      { boxShadow: `0 0 14px ${color}` },
      { boxShadow: `0 0 0 ${color}` },
    ],
    { duration: 600, easing: 'ease-in-out', iterations: Infinity }
  );
}

export function stopPulse(el) {
  if (!el) return;
  el.getAnimations().forEach(a => a.cancel());
  el.style.boxShadow = '';
}
