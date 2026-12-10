/* OBS: show Facebook then YouTube every two minutes; ten seconds per platform.
   Timings start when this browser source loads. No network requests required. */
(() => {
  'use strict';
  if (document.getElementById('kicc-social-prompt')) return;
  const INTERVAL_MS = 2 * 60 * 1000;
  const VISIBLE_MS = 10 * 1000;
  const platforms = [
    {
      name: 'Facebook', accent: '#1877f2',
      account: 'KICC Wolverhampton',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#1877f2"/><path fill="#fff" d="M36 57V35h7l1-9h-8v-5c0-3 1-5 5-5h4V8c-2 0-4-1-7-1-8 0-13 5-13 13v6h-7v9h7v22z"/></svg>'
    },
    {
      name: 'YouTube', accent: '#ff0033',
      account: '@KiccWolverhampton',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="1" y="10" width="62" height="44" rx="13" fill="#ff0033"/><path d="M26 21 44 32 26 43Z" fill="#fff"/></svg>'
    }
  ];
  const card = document.createElement('aside');
  card.id = 'kicc-social-prompt';
  card.className = 'kicc-social-prompt';
  card.setAttribute('aria-hidden', 'true');
  card.innerHTML = '<div class="social-icon"></div><p class="social-account"></p>';
  document.body.appendChild(card);
  let sequenceTimer;
  function showPrompt(index) {
    const platform = platforms[index];
    card.style.setProperty('--social-accent', platform.accent);
    card.querySelector('.social-icon').innerHTML = platform.icon;
    const account = window.KICCMedia?.settings[index === 0 ? 'facebook' : 'youtube'] || platform.account;
    card.querySelector('.social-account').textContent = account;
    card.setAttribute('aria-label', `${platform.name}: ${account}`);
    card.setAttribute('aria-hidden', 'false');
    card.classList.add('is-visible');
    clearTimeout(sequenceTimer);
    sequenceTimer = setTimeout(() => {
      if (index + 1 < platforms.length) {
        showPrompt(index + 1);
      } else {
        card.classList.remove('is-visible');
        card.setAttribute('aria-hidden', 'true');
      }
    }, VISIBLE_MS);
  }
  // Facebook at 02:00, YouTube at 02:10, hide at 02:20; repeat at 04:00.
  setInterval(() => showPrompt(0), INTERVAL_MS);
  window.addEventListener('kicc-command', event => { if (event.detail.action === 'social') showPrompt(0); });
})();
