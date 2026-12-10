(() => {
  'use strict';
  const media = window.KICCMedia;
  let target = Date.parse(media.settings.eventStart);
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
    document.getElementById('status').textContent = seconds === 0
      ? 'WELCOME — PLEASE PREPARE YOUR HEARTS FOR WORSHIP' : 'COUNTING DOWN TO OUR CAROL SERVICE';
    document.querySelector('.countdown').setAttribute('aria-label', `Time until ${media.displayValues().eventDate}, ${media.displayValues().eventTime}, London time`);
  }
  tick();
  setInterval(tick, 1000);
  // Derive the message from elapsed time: no growing queues during multi-day streams.
  function rotateMessage() {
    const messages = media.settings.announcements;
    const message = messages[Math.floor(Date.now() / 30000) % messages.length];
    document.getElementById('message-label').textContent = message.title;
    document.getElementById('message-text').textContent = message.text;
  }
  const infoPanels = [...document.querySelectorAll('[data-info-panel]')];
  function rotateInfo() {
    const index = Math.floor(Date.now() / 20000) % Math.max(1, infoPanels.length);
    infoPanels.forEach((panel,i) => { panel.hidden = i !== index; });
  }
  rotateInfo(); setInterval(rotateInfo,20000);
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
  let autoplayBlocked = false;
  function updateAudioUI() {
    const playing = !music.paused && !music.error;
    media.reportAudio(music.error ? "Audio file unavailable" : playing ? "Playing" : autoplayBlocked ? "Autoplay blocked — use OBS Interact" : "Paused / awaiting interaction");
    controls.classList.toggle('playing', playing);
    toggle.textContent = playing ? 'Pause music' : 'Enable background music';
    toggle.setAttribute('aria-pressed', String(playing));
  }
  async function playMusic() {
    try { await music.play(); autoplayBlocked=false; status.textContent = ''; }
    catch { autoplayBlocked=true; status.textContent = 'Click to start audio'; }
    updateAudioUI();
  }
  toggle.addEventListener('click', () => {
    if (music.paused) playMusic(); else music.pause();
  });
  document.getElementById('music-volume').addEventListener('input', event => {
    music.volume = Number(event.target.value);
  });
  music.addEventListener('play', updateAudioUI);
  music.addEventListener('playing', updateAudioUI);
  music.addEventListener('waiting', () => media.reportAudio('Buffering audio'));
  music.addEventListener('stalled', () => media.reportAudio('Audio stalled — check source'));
  music.addEventListener('pause', updateAudioUI);
  music.addEventListener('error', () => {
    status.textContent = 'Music unavailable — check the local audio file';
    updateAudioUI();
  });
  media.subscribe(settings => {
    target = Date.parse(settings.eventStart);
    tick(); rotateMessage();
    music.volume = settings.musicVolume;
    document.getElementById('music-volume').value = String(settings.musicVolume);
    music.defaultPlaybackRate = settings.musicSpeed;
    music.playbackRate = settings.musicSpeed;
    if (settings.musicEnabled && new URLSearchParams(location.search).get('preview') !== '1') { if (music.paused) playMusic(); }
    else music.pause();
  });
})();
