(() => {
  const menu = document.querySelector('.nav-inner .store-menu');
  const panel = menu?.querySelector('.store-menu-panel');
  if (!panel) return;

  const showPreview = target => {
    const link = target?.closest('[data-menu-image]');
    const source = link?.dataset.menuImage;
    if (source) {
      panel.style.setProperty('--menu-preview', 'url(' + JSON.stringify(source) + ')');
      panel.dataset.menuPreview = link.dataset.menuCategory;
    } else {
      panel.style.removeProperty('--menu-preview');
      delete panel.dataset.menuPreview;
    }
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
