(() => {
  const trigger = document.querySelector('.mobile-menu[aria-controls="afl-mobile-catalog"]');
  const dialog = document.querySelector('#afl-mobile-catalog');
  if (!trigger || !dialog || typeof dialog.showModal !== 'function') return;

  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    const desktopMenu = document.querySelector('#navigation .store-menu');
    if (desktopMenu) desktopMenu.open = false;
    dialog.querySelector('.afl-mobile-catalog-body').scrollTop = 0;
    dialog.showModal();
    trigger.setAttribute('aria-expanded', 'true');
  });

  dialog.querySelector('[data-mobile-catalog-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    if (trigger.getClientRects().length) trigger.focus({ preventScroll: true });
  });
  window.addEventListener('resize', () => {
    if (dialog.open && !trigger.getClientRects().length) dialog.close();
  }, { passive: true });
})();
