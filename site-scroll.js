(() => {
  if (typeof window.Lenis !== 'function') return;

  const nativeScroll = 'dialog, .pswp, .select2-container, textarea, select, input[type="number"], [contenteditable], #navigation.open';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let scroll;

  function configure() {
    scroll?.destroy();
    scroll = reducedMotion.matches ? null : new window.Lenis({
      autoRaf: true,
      smoothWheel: true,
      wheelMultiplier: 0.64,
      lerp: 0.105,
      syncTouch: false,
      anchors: true,
      stopInertiaOnNavigate: true,
      allowNestedScroll: true,
      prevent: element => element.matches(nativeScroll),
      virtualScroll: ({ event }) => !event.shiftKey && !event.ctrlKey && !document.querySelector('dialog[open], .pswp--open')
    });
  }

  reducedMotion.addEventListener('change', configure);
  configure();
})();
