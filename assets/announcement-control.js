/* Bridge the media panel to existing announcement controls. */
window.addEventListener('kicc-command', event => {
  const action=event.detail.action;
  if(action==='announcement-next') {
    if(typeof nextSlide==='function') nextSlide(); else if(typeof show==='function') show(idx+1);
  }
  if(action==='announcement-prev') {
    if(typeof prevSlide==='function') prevSlide(); else if(typeof show==='function') show(idx-1);
  }
  if(action==='announcement-play') {
    if(typeof startAutoPlay==='function') {autoPlayCheckbox.checked=true;startAutoPlay();}
    else if(typeof toggle==='function' && !timer) toggle();
  }
  if(action==='announcement-pause') {
    if(typeof stopAutoPlay==='function') {autoPlayCheckbox.checked=false;stopAutoPlay();}
    else if(typeof toggle==='function' && timer) toggle();
  }
});
