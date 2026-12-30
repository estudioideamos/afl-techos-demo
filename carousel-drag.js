(() => {
  function mouseDrag(surface, { canStart, start, move, finish }) {
    let gesture;
    let blockClick = false;

    surface.addEventListener('pointerdown', event => {
      if (!event.isPrimary) return;
      blockClick = false;
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      if (event.target.closest('button, input, select, textarea, [contenteditable]') || !canStart()) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
    });

    surface.addEventListener('pointermove', event => {
      if (gesture?.id !== event.pointerId || !(event.buttons & 1)) return;
      const offset = event.clientX - gesture.x;
      if (!gesture.dragging) {
        const vertical = Math.abs(event.clientY - gesture.y);
        if (vertical > 8 && vertical > Math.abs(offset)) {
          gesture = null;
          return;
        }
        if (Math.abs(offset) < 8) return;
        gesture.dragging = true;
        surface.setPointerCapture(event.pointerId);
        surface.classList.add('is-mouse-dragging');
        start();
      }
      event.preventDefault();
      move(offset);
    });

    function end(event) {
      if (gesture?.id !== event.pointerId) return;
      const current = gesture;
      gesture = null;
      if (!current.dragging) return;
      surface.classList.remove('is-mouse-dragging');
      blockClick = event.type === 'pointerup';
      if (surface.hasPointerCapture(event.pointerId)) surface.releasePointerCapture(event.pointerId);
      finish(blockClick ? event.clientX - current.x : 0);
    }

    surface.addEventListener('pointerup', end);
    surface.addEventListener('pointercancel', end);
    surface.addEventListener('lostpointercapture', end);
    surface.addEventListener('pointerleave', () => {
      if (gesture && !gesture.dragging) gesture = null;
    });
    surface.addEventListener('dragstart', event => {
      if (gesture || event.target.closest('img')) event.preventDefault();
    });
    surface.addEventListener('click', event => {
      if (!blockClick || !event.detail) return;
      blockClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);
  }

  document.querySelectorAll('[data-category-carousel] .category-track').forEach(track => {
    let left;
    track.classList.add('afl-mouse-carousel');
    mouseDrag(track, {
      canStart: () => track.scrollWidth > track.clientWidth,
      start: () => { left = track.scrollLeft; },
      move: offset => { track.scrollLeft = left - offset; },
      finish: () => {}
    });
  });

  if (!window.jQuery) return;
  const initializeGallery = gallery => {
    const viewport = gallery.querySelector('.flex-viewport');
    const slider = window.jQuery(gallery).data('flexslider');
    if (!viewport || !slider || slider.count < 2 || viewport.classList.contains('afl-mouse-carousel')) return;
    const track = gallery.querySelector('.woocommerce-product-gallery__wrapper');
    if (!track) return;

    viewport.classList.add('afl-mouse-carousel');
    mouseDrag(viewport, {
      canStart: () => !slider.animating,
      start: () => {},
      move: offset => {
        const atEdge = offset > 0 ? slider.currentSlide === 0 : slider.currentSlide === slider.last;
        track.style.translate = `${offset * (atEdge ? 0.25 : 1)}px`;
      },
      finish: offset => {
        track.style.translate = '';
        if (Math.abs(offset) < 35) return;
        const target = slider.currentSlide + (offset < 0 ? 1 : -1);
        if (target >= 0 && target <= slider.last) slider.flexAnimate(target, true);
      }
    });
  };
  window.jQuery(document).on('wc-product-gallery-after-init', '.woocommerce-product-gallery', event => initializeGallery(event.currentTarget));
  window.jQuery(() => document.querySelectorAll('.woocommerce-product-gallery').forEach(initializeGallery));
})();
