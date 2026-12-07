(() => {
  'use strict';
  const target = Date.parse('2026-12-13T11:00:00+00:00');
  function tick() {
    const seconds = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const values = {
      days: Math.floor(seconds / 86400), hours: Math.floor(seconds % 86400 / 3600),
      mins: Math.floor(seconds % 3600 / 60), secs: seconds % 60
    };
    for (const [id, value] of Object.entries(values)) {
      const element = document.getElementById(id);
      const next = String(value).padStart(2, '0');
      if (element.textContent !== next) element.textContent = next;
    }
    if (seconds === 0) document.getElementById('status').textContent = 'WELCOME — PLEASE PREPARE YOUR HEARTS FOR WORSHIP';
  }
  tick();
  setInterval(tick, 1000);
  // Derive the message from elapsed time: no growing queues during multi-day streams.
  const messages = [
    ['You are welcome here', 'Celebrate the birth of Jesus Christ with our church family.'],
    ['Good news of great joy', '“For unto you is born this day … a Saviour, which is Christ the Lord.” — Luke 2:11, KJV excerpt'],
    ['Christmas at KICC Wolverhampton', 'Carols, Scripture and worship. Invite your family, friends and neighbours.'],
    ['Join us in person', 'Dunstall Hill Community Centre, WV6 0NH. Doors open at 10:30 AM.'],
    ['Stay connected', 'Facebook: KICC Wolverhampton · YouTube: @KiccWolverhampton'],
    ['The hope of Christmas', '“Glory to God in the highest, and on earth peace, good will toward men.” — Luke 2:14, KJV']
  ];
  function rotateMessage() {
    const message = messages[Math.floor(Date.now() / 30000) % messages.length];
    document.getElementById('message-label').textContent = message[0];
    document.getElementById('message-text').textContent = message[1];
  }
  rotateMessage();
  setInterval(rotateMessage, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); rotateMessage(); } });

  const music = document.getElementById('background-music');
  const controls = document.getElementById('audio-controls');
  const toggle = document.getElementById('music-toggle');
  const status = document.getElementById('music-status');
  music.volume = 0.16;
  // A gentle tempo lift while preserving the original pitch.
  music.defaultPlaybackRate = 1.15;
  music.playbackRate = 1.15;
  music.preservesPitch = true;
  function updateAudioUI() {
    const playing = !music.paused && !music.error;
    controls.classList.toggle('playing', playing);
    toggle.textContent = playing ? 'Pause music' : 'Enable background music';
    toggle.setAttribute('aria-pressed', String(playing));
  }
  async function playMusic() {
    try { await music.play(); status.textContent = ''; }
    catch { status.textContent = 'Click to start audio'; }
    updateAudioUI();
  }
  toggle.addEventListener('click', () => {
    if (music.paused) playMusic(); else music.pause();
  });
  document.getElementById('music-volume').addEventListener('input', event => {
    music.volume = Number(event.target.value);
  });
  music.addEventListener('play', updateAudioUI);
  music.addEventListener('pause', updateAudioUI);
  music.addEventListener('error', () => {
    status.textContent = 'Music unavailable — check the local audio file';
    updateAudioUI();
  });
  playMusic();
})();
