/* OBS: alternate Facebook / YouTube every five minutes; visible for one minute.
   Timings start when this browser source loads. No network requests required. */
(() => {
  'use strict';
  if (document.getElementById('kicc-social-prompt')) return;
  const INTERVAL_MS = 5 * 60 * 1000;
  const VISIBLE_MS = 60 * 1000;
  const platforms = [
    {
      name: 'Facebook', accent: '#1877f2',
      action: 'Follow and like us on Facebook',
      account: 'KICC Wolverhampton',
      note: 'Watch live and share the service',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#1877f2"/><path fill="#fff" d="M36 57V35h7l1-9h-8v-5c0-3 1-5 5-5h4V8c-2 0-4-1-7-1-8 0-13 5-13 13v6h-7v9h7v22z"/></svg>'
    },
    {
      name: 'YouTube', accent: '#ff0033',
      action: 'Subscribe to our YouTube channel',
      account: '@KiccWolverhampton',
      note: 'Like the service and turn on notifications',
      icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="1" y="10" width="62" height="44" rx="13" fill="#ff0033"/><path d="M26 21 44 32 26 43Z" fill="#fff"/></svg>'
    }
  ];
  const card = document.createElement('aside');
  card.id = 'kicc-social-prompt';
  card.className = 'kicc-social-prompt';
  card.setAttribute('aria-hidden', 'true');
  card.innerHTML = '<div class="social-heading"><div class="social-icon"></div><div class="social-platform"></div></div><p class="social-action"></p><p class="social-account"></p><p class="social-note"></p>';
  document.body.appendChild(card);
  let nextPlatform = 0;
  let hideTimer;
  function showNextPrompt() {
    const platform = platforms[nextPlatform];
    nextPlatform = (nextPlatform + 1) % platforms.length;
    card.style.setProperty('--social-accent', platform.accent);
    card.querySelector('.social-icon').innerHTML = platform.icon;
    for (const [selector, value] of [
      ['.social-platform', platform.name], ['.social-action', platform.action],
      ['.social-account', platform.account], ['.social-note', platform.note]
    ]) card.querySelector(selector).textContent = value;
    card.setAttribute('aria-label', `${platform.name}: ${platform.action}. ${platform.account}`);
    card.setAttribute('aria-hidden', 'false');
    card.classList.add('is-visible');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      card.classList.remove('is-visible');
      card.setAttribute('aria-hidden', 'true');
    }, VISIBLE_MS);
  }
  // First Facebook prompt at 05:00, YouTube at 10:00, Facebook at 15:00, etc.
  setInterval(showNextPrompt, INTERVAL_MS);
})();
