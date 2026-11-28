// Mobile message preview: native modal, existing content, no network request.
(() => {
  const trigger = document.querySelector('.mobile-message-link');
  const dialog = document.querySelector('.mobile-message-dialog');
  const original = document.querySelector('.windows > .win-msg');
  if (!trigger || !dialog || !original || !dialog.showModal) return;
  const media = matchMedia('(width < 600px)');
  trigger.addEventListener('click', () => {
    if (!media.matches || dialog.open) return;
    const slot = dialog.querySelector('.mobile-message-slot');
    if (!slot.firstElementChild) slot.append(original.cloneNode(true));
    dialog.showModal();
  });
  dialog.querySelector('.mobile-message-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  }});
  dialog.addEventListener('close', () => { if (media.matches) trigger.focus({preventScroll:true}); });
  media.addEventListener('change', e => { if (!e.matches && dialog.open) dialog.close(); });
})();
