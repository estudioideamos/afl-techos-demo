(() => {
  const menu = document.querySelector('.nav-inner .store-menu');
  const panel = menu?.querySelector('.store-menu-panel');
  if (!panel) return;

  const showPreview = target => {
    const source = target?.closest('[data-menu-image]')?.dataset.menuImage;
    if (source) panel.style.setProperty('--menu-preview', 'url(' + JSON.stringify(source) + ')');
    else panel.style.removeProperty('--menu-preview');
  };

  panel.addEventListener('pointerover', event => {
    if (event.pointerType !== 'touch') showPreview(event.target);
  });
  panel.addEventListener('pointerleave', () => showPreview(panel.querySelector(':focus-visible')));
  panel.addEventListener('focusin', event => showPreview(event.target));
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
  menu.addEventListener('toggle', () => {
    if (!menu.open) showPreview(null);
  });
})();
