window.bindFloatingStick = (screen, pad, stick) => {
  let contact = null;
  function reset(event) {
    if (!contact || ('pointerId' in event && contact.id !== event.pointerId)) return;
    const { id } = contact;
    contact = null;
    if (pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
    stick.style.translate = '';
    stick.style.removeProperty('--stick-x');
    stick.style.removeProperty('--stick-y');
    delete stick.dataset.active;
  }
  pad.addEventListener('pointerdown', event => {
    if (contact || event.button !== 0) return;
    const { left, top, width, height } = stick.getBoundingClientRect();
    const scale = screen.getBoundingClientRect().width / screen.offsetWidth;
    const { clientX: x, clientY: y, pointerId: id } = event;
    contact = { id, x, y, scale };
    stick.style.translate = `${(x - left - width / 2) / scale}px ${(y - top - height / 2) / scale}px`;
    stick.dataset.active = 'true';
    pad.setPointerCapture(id);
    event.preventDefault();
  });
  pad.addEventListener('pointermove', event => {
    if (contact?.id !== event.pointerId) return;
    const x = (event.clientX - contact.x) / contact.scale;
    const y = (event.clientY - contact.y) / contact.scale;
    const fraction = 23 / Math.max(23,Math.hypot(x,y));
    stick.style.setProperty('--stick-x', `${x * fraction}px`);
    stick.style.setProperty('--stick-y', `${y * fraction}px`);
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) pad.addEventListener(type, reset);
  for (const type of ['blur','resize','pagehide']) window.addEventListener(type, reset);
  document.addEventListener('visibilitychange', event => { if (document.hidden) reset(event); });
};
