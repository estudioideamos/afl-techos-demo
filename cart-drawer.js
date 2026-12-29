(() => {
  const dialog = document.querySelector('[data-cart-drawer]');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const close = dialog.querySelector('[data-cart-close]');
  let opener;

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-cart-open]');
    if (!trigger || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || dialog.open) return;

    event.preventDefault();
    opener = trigger;
    opener.setAttribute('aria-expanded', 'true');
    dialog.showModal();
    close.focus({ preventScroll: true });
    if (dialog.querySelector('.widget_shopping_cart_content')) {
      window.jQuery?.(document.body).trigger('wc_fragment_refresh');
    }
  });

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!opener) return;
    opener.setAttribute('aria-expanded', 'false');
    opener.focus({ preventScroll: true });
    opener = null;
  });

  window.jQuery?.(document.body).on('removed_from_cart', (event, fragments, hash, removed) => {
    if (dialog.open && removed?.[0] && !document.activeElement?.closest('[data-cart-drawer]')) {
      close.focus({ preventScroll: true });
    }
  });
})();
