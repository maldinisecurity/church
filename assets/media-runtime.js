/* Shared settings and localhost transport used by OBS and the operator browser. */
(() => {
  'use strict';
  const defaults = window.KICC_DEFAULTS;
  document.documentElement.classList.toggle('kicc-preview', new URLSearchParams(location.search).get('preview') === '1');
  const storageKey = 'kicc-media-settings-v1';
  let settings = {...defaults}, connected = false, cursor = null, version = -1, instance = null, polling = false;
  const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : String(Math.random());
  const status = {audio: 'Not an audio screen'};
  const listeners = new Set();
  function validate(input) {
    const result = {};
    if (!input || typeof input !== 'object') return result;
    for (const [key, fallback] of Object.entries(defaults)) {
      const value = input[key];
      if (typeof fallback === 'string' && typeof value === 'string' && value.trim() && value.length <= 500) result[key] = value.trim();
      if (typeof fallback === 'boolean' && typeof value === 'boolean') result[key] = value;
    }
    if (result.eventStart && (!Number.isFinite(Date.parse(result.eventStart)) || !/(Z|[+-]\d{2}:\d{2})$/.test(result.eventStart))) delete result.eventStart;
    for (const key of ['doorsTime','sundayTime']) if (result[key] && !/^([01]\d|2[0-3]):[0-5]\d$/.test(result[key])) delete result[key];
    if (result.facebookUrl && !/^https:\/\//.test(result.facebookUrl)) delete result.facebookUrl;
    if (Number.isFinite(input.musicVolume)) result.musicVolume = Math.max(0, Math.min(.5, input.musicVolume));
    if (Number.isFinite(input.musicSpeed)) result.musicSpeed = Math.max(.75, Math.min(1.5, input.musicSpeed));
    if (Array.isArray(input.announcements)) {
      const clean = input.announcements.filter(a => a && typeof a.title === 'string' && typeof a.text === 'string' && a.title.trim() && a.text.trim()).slice(0,12).map(a => ({title:a.title.trim().slice(0,80),text:a.text.trim().slice(0,240)}));
      if (clean.length) result.announcements = clean;
    }
    return result;
  }
  function time(value) {
    const [hour,minute] = value.split(':').map(Number);
    return `${hour % 12 || 12}:${String(minute).padStart(2,'0')} ${hour < 12 ? 'AM' : 'PM'}`;
  }
  function displayValues() {
    const date = new Date(settings.eventStart);
    const format = opts => new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',...opts}).format(date);
    return {...settings, facebookDisplayUrl:settings.facebookUrl.replace(/^https:\/\/(www\.)?/,''), doors:time(settings.doorsTime), serviceTime:time(settings.sundayTime),
      eventDate:format({weekday:'long',day:'numeric',month:'long',year:'numeric'}),
      eventShortDate:format({weekday:'long',day:'numeric',month:'long'}).toUpperCase(),
      eventTime:format({hour:'numeric',minute:'2-digit',hour12:true}).toUpperCase(),
      postcode:settings.location.match(/[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i)?.[0] || settings.location,
      fullVenue:`${settings.venue}, ${settings.location}`};
  }
  function render() {
    const values = displayValues();
    document.querySelectorAll('[data-church]').forEach(el => { const value = values[el.dataset.church]; if (typeof value === 'string' && el.textContent !== value) el.textContent = value; });
    document.querySelectorAll('[data-church-href="facebookUrl"]').forEach(el => { el.href = settings.facebookUrl; });
    document.querySelectorAll('[data-event-heading]').forEach(el => {
      if (el.dataset.currentTitle === settings.eventName) return;
      el.dataset.currentTitle = settings.eventName;
      const words=settings.eventName.split(' '), first=document.createTextNode(words.shift());
      const rest=document.createElement('em'); rest.textContent=words.join(' ');
      el.replaceChildren(first,document.createElement('br'),rest);
    });
    document.documentElement.classList.toggle('kicc-ticker-hidden', !settings.tickerVisible);
  }
  function apply(input, persist=true) {
    settings = {...defaults,...validate(input)};
    if (persist) try { localStorage.setItem(storageKey,JSON.stringify(settings)); } catch { /* File sources can disallow storage. */ }
    render(); listeners.forEach(fn => fn(settings));
    window.dispatchEvent(new CustomEvent('kicc-settings',{detail:settings}));
  }
  try { apply(JSON.parse(localStorage.getItem(storageKey) || '{}'),false); } catch { render(); }
  window.addEventListener('storage',event => { if (event.key === storageKey) try { apply(JSON.parse(event.newValue || '{}'),false); } catch {} });
  async function poll() {
    if (polling) return;
    if (!['127.0.0.1','localhost'].includes(location.hostname) || new URLSearchParams(location.search).get('preview') === '1') return;
    polling = true;
    try {
      const query = new URLSearchParams({client:id,screen:location.pathname,audio:status.audio});
      const response = await fetch(`/api/state?${query}`,{cache:'no-store',signal:AbortSignal.timeout(3000)});
      if (!response.ok) throw new Error('Media server unavailable');
      const payload = await response.json();
      connected = true;
      if (instance !== payload.instance) { instance=payload.instance;cursor=null;version=-1; }
      if (version !== payload.version) { version = payload.version; apply(payload.settings); }
      if (cursor !== null) for (const command of payload.commands) {
        if (command.id > cursor) window.dispatchEvent(new CustomEvent('kicc-command',{detail:command}));
      }
      cursor = payload.lastCommand;
      window.dispatchEvent(new CustomEvent('kicc-server',{detail:payload}));
    } catch { connected = false; window.dispatchEvent(new CustomEvent('kicc-disconnected')); }
    finally { polling = false; }
  }
  async function post(endpoint, data) {
    if (!connected) throw new Error('Start the media server and open this panel at http://127.0.0.1:4173/operator.html');
    const response = await fetch(`/api/${endpoint}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Unable to save');
    await poll(); return result;
  }
  window.KICCMedia = {
    get settings(){ return settings; }, get connected(){ return connected; },
    subscribe(fn){listeners.add(fn);fn(settings);return () => listeners.delete(fn);},
    save(input){return post('settings',input);},
    command(action){return post('command',{action});},
    reportAudio(value){status.audio=value;}, validate, time, displayValues
  };
  poll(); setInterval(poll,2000);
})();
