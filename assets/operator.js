(() => {
  'use strict';
  const media = window.KICCMedia;
  const form = document.getElementById('settings-form');
  let dirty = false, loadedServer = false;
  const result = document.getElementById('result');
  const allButtons = [...document.querySelectorAll('button')];
  function messageEditor(message) {
    const fieldset = document.createElement('fieldset');
    const title = document.createElement('input');title.required=true;title.maxLength=80;title.value=message.title;title.setAttribute('aria-label','Message title');title.dataset.part='title';
    const text = document.createElement('textarea');text.required=true;text.maxLength=240;text.rows=3;text.value=message.text;text.setAttribute('aria-label','Message text');text.dataset.part='text';
    const remove = document.createElement('button');remove.type='button';remove.textContent='Remove';remove.onclick=() => fieldset.remove();
    fieldset.append(title,text,remove);document.getElementById('message-editors').append(fieldset);
  }
  function populate(settings) {
    for (const input of form.elements) if (input.name && settings[input.name] !== undefined) input.value=settings[input.name];
    document.getElementById('ticker').checked=settings.tickerVisible;
    document.getElementById('music').checked=settings.musicEnabled;
    document.getElementById('volume').value=settings.musicVolume;
    document.getElementById('volume-value').textContent=`${Math.round(settings.musicVolume*100)}%`;
    document.getElementById('speed').value=String(settings.musicSpeed);
    document.getElementById('message-editors').replaceChildren();
    settings.announcements.forEach(messageEditor);
  }
  populate(media.settings);
  document.addEventListener('input',() => {dirty=true;});
  document.getElementById('volume').addEventListener('input',event => { document.getElementById('volume-value').textContent=`${Math.round(event.target.value*100)}%`; });
  function setConnected(connected) {
    allButtons.forEach(button=>button.disabled=!connected);
    document.getElementById('connection').textContent=connected?'Connected to local media server. Controls are ready.':'Not connected. Run python3 scripts/media_server.py, then open http://127.0.0.1:4173/operator.html';
  }
  setConnected(media.connected);
  window.addEventListener('kicc-server',event => {
    setConnected(true);
    if (!loadedServer) { if (!dirty) populate(event.detail.settings); loadedServer=true; }
    const clients=document.getElementById('clients');clients.replaceChildren();
    for (const client of event.detail.clients) {
      if (client.screen.endsWith('/operator.html')) continue;
      const row=document.createElement('li');row.textContent=`${decodeURIComponent(client.screen)} — ${client.audio}`;clients.append(row);
    }
    if (!clients.children.length) {const row=document.createElement('li');row.textContent='No display sources connected yet.';clients.append(row);}
  });
  window.addEventListener('kicc-disconnected',()=>setConnected(false));
  async function perform(work,success) {
    try { await work();result.textContent=success; } catch(error) {result.textContent=error.message;}
  }
  form.addEventListener('submit',event => {
    event.preventDefault();const data=Object.fromEntries(new FormData(form));
    perform(()=>media.save(data),'Church settings saved. Connected screens are updating.');
  });
  document.getElementById('apply-live').onclick=()=>perform(()=>media.save({tickerVisible:document.getElementById('ticker').checked,musicEnabled:document.getElementById('music').checked,musicVolume:Number(document.getElementById('volume').value),musicSpeed:Number(document.getElementById('speed').value)}),'Live controls saved. Check the connected-screen audio status.');
  document.querySelectorAll('[data-command]').forEach(button=>{button.onclick=()=>perform(()=>media.command(button.dataset.command),'Command sent to connected sources.');});
  document.getElementById('add-message').onclick=()=>{if(document.querySelectorAll('#message-editors fieldset').length<12)messageEditor({title:'',text:''});};
  document.getElementById('messages-form').addEventListener('submit',event=>{
    event.preventDefault();const announcements=[...document.querySelectorAll('#message-editors fieldset')].map(row=>({title:row.querySelector('[data-part="title"]').value,text:row.querySelector('[data-part="text"]').value}));
    if(!announcements.length){result.textContent='Keep at least one message.';return;}
    perform(()=>media.save({announcements}),'Messages saved to the countdown and Christmas announcement screen.');
  });
})();
