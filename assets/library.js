(() => {
  const cards=[...document.querySelectorAll('.media-card')];
  document.getElementById('search').addEventListener('input',event=>{
    const query=event.target.value.trim().toLowerCase();
    cards.forEach(card=>{card.hidden=!card.dataset.search.toLowerCase().includes(query);});
    document.querySelectorAll('.library-section').forEach(section=>{section.hidden=![...section.querySelectorAll('.media-card')].some(card=>!card.hidden);});
  });
  document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
    const url=new URL(button.dataset.copy,location.protocol==='file:'?'http://127.0.0.1:4173/':new URL('.',location.href));
    try {await navigator.clipboard.writeText(url.href);document.getElementById('copy-status').textContent='Copied: '+url.href;}
    catch {document.getElementById('copy-status').textContent='OBS URL: '+url.href;}
  }));
  document.querySelectorAll('[data-preview]').forEach(details=>details.addEventListener('toggle',()=>{
    const container=details.querySelector('.preview-window');
    if(details.open&&!container.children.length){const frame=document.createElement('iframe');frame.src=details.dataset.preview+'?preview=1';frame.title='Preview: '+details.closest('article').querySelector('h3').textContent;frame.setAttribute('tabindex','-1');container.append(frame);
      const fit=()=>{const scale=container.clientWidth/1920;frame.style.transform=`scale(${scale})`;container.style.height=`${1080*scale}px`;};
      fit();details.previewObserver=new ResizeObserver(fit);details.previewObserver.observe(container);}
    if(!details.open){details.previewObserver?.disconnect();container.replaceChildren();}
  }));
})();
