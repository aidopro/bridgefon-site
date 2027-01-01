(() => {
  if (location.hostname === 'www.bridgefon.com') {
    location.replace('https://bridgefon.com' + location.pathname + location.search + location.hash);
    return;
  }
  const pin = document.getElementById('pin');
  const desk = document.getElementById('desk');
  const notes = document.getElementById('notes');
  const views = document.querySelectorAll('[data-view]');
  function switchView(name) {
    notes.hidden = name !== 'notes';
    desk.querySelector('img.window').hidden = !notes.hidden;
    views.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.view === name)));
  }
  views.forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));

  // All interaction is confined to the two sample windows. No screen access.
  function move(x, y) {
    const w = desk.clientWidth, h = desk.clientHeight;
    const clamp = (value, max) => Math.max(0, Math.min(max, value));
    pin.style.left = (100 * clamp(x, w - pin.offsetWidth) / w) + '%';
    pin.style.top = (100 * clamp(y, h - pin.offsetHeight) / h) + '%';
  }
  let pointer = null;
  let dragged = false;
  pin.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    pin.setPointerCapture(e.pointerId);
    dragged = false;
    pointer = {id:e.pointerId, x:e.clientX, y:e.clientY, left:pin.offsetLeft, top:pin.offsetTop};
  });
  pin.addEventListener('pointermove', e => {
    if (!pointer || pointer.id !== e.pointerId) return;
    const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) dragged = true;
    if (dragged) move(pointer.left + dx, pointer.top + dy);
  });
  pin.addEventListener('lostpointercapture', () => { pointer = null; });
  pin.addEventListener('click', e => {
    if (!dragged || e.detail === 0) switchView(notes.hidden ? 'notes' : 'trip');
    dragged = false;
  });
  pin.addEventListener('keydown', e => {
    const delta = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
    if (!delta) return;
    e.preventDefault();
    move(pin.offsetLeft + delta[0] * 14, pin.offsetTop + delta[1] * 14);
  });
  window.addEventListener('resize', () => {
    if (pin.style.left) move(pin.offsetLeft, pin.offsetTop);
  });

  const items = document.querySelectorAll('.step');
  items.forEach(item => item.addEventListener('click', () => {
    items.forEach(other => {
      other.setAttribute('aria-pressed', String(item === other));
      document.getElementById(other.getAttribute('aria-controls')).hidden = item !== other;
    });
  }));

  const popup = document.getElementById('videoDialog');
  const watch = document.getElementById('watch');
  const clip = document.getElementById('clip');
  if (popup.showModal) {
    watch.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (!clip.hasAttribute('src')) clip.src = watch.href;
      popup.showModal();
      clip.play().catch(() => { /* Native controls and release link stay available. */ });
    });
    popup.addEventListener('close', () => {
      clip.pause();
      clip.currentTime = 0;
    });
    popup.addEventListener('click', e => {
      if (e.target !== popup) return;
      const r = popup.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) popup.close();
    });
  }
})();
