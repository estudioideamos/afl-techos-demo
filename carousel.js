document.querySelectorAll('[data-category-carousel]').forEach(carousel => {
  const track = carousel.querySelector('.category-track');
  const slides = Array.from(track.children);
  if (slides.length < 2) return;

  const controls = carousel.querySelector('.category-controls');
  const toggle = carousel.querySelector('[data-category-toggle]');
  const range = carousel.querySelector('[data-category-range]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  let visible = false;
  let timer;

  function metrics() {
    const step = slides[1].offsetLeft - slides[0].offsetLeft;
    const columns = Math.min(slides.length, Math.ceil(track.clientWidth / step));
    const position = Math.round(track.scrollLeft / step);
    return { step, columns, position, end: slides.length - columns };
  }

  function update() {
    const { columns, position, end } = metrics();
    controls.hidden = end <= 0;
    range.textContent = `${position + 1}\u2013${position + columns} de ${slides.length} categor\u00edas`;
    toggle.toggleAttribute('data-paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Reproducir carrusel' : 'Pausar carrusel');
  }

  function move(direction) {
    const { step, position, end } = metrics();
    const wrap = position + direction > end || position + direction < 0;
    const target = wrap ? (direction > 0 ? 0 : end) : position + direction;
    track.scrollTo({ left: target * step, behavior: wrap || reducedMotion.matches ? 'instant' : 'smooth' });
  }

  function schedule() {
    clearTimeout(timer);
    if (paused || !visible || document.hidden || track.matches(':hover') || carousel.matches(':focus-within')) return;
    timer = setTimeout(() => {
      move(1);
      schedule();
    }, 4000);
  }

  carousel.querySelector('[data-category-prev]').addEventListener('click', () => move(-1));
  carousel.querySelector('[data-category-next]').addEventListener('click', () => move(1));
  toggle.addEventListener('click', () => {
    paused = !paused;
    update();
    schedule();
  });

  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('pointerenter', schedule);
  track.addEventListener('pointerleave', schedule);
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => requestAnimationFrame(schedule));
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', event => {
    paused = event.matches;
    update();
    schedule();
  });

  new ResizeObserver(update).observe(track);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: 0.35 }).observe(track);

  update();
});
