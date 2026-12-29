document.querySelectorAll('[data-category-carousel]').forEach(carousel => {
  const track = carousel.querySelector('.category-track');
  const slides = Array.from(track.children);
  if (slides.length < 2) return;

  const controls = carousel.querySelector('.category-controls');
  const range = carousel.querySelector('[data-category-range]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let advanced = false;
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
  }

  function move(direction) {
    const { step, position, end } = metrics();
    const wrap = position + direction > end || position + direction < 0;
    const target = wrap ? (direction > 0 ? 0 : end) : position + direction;
    track.scrollTo({ left: target * step, behavior: wrap || reducedMotion.matches ? 'instant' : 'smooth' });
  }

  function schedule() {
    clearTimeout(timer);
    if (advanced || reducedMotion.matches || !visible || document.hidden || track.matches(':hover') ||
        carousel.matches(':focus-within') || metrics().end <= 0) return;
    timer = setTimeout(() => {
      advanced = true;
      move(1);
    }, 3400);
  }

  function navigate(direction) {
    advanced = true;
    clearTimeout(timer);
    move(direction);
  }

  carousel.querySelector('[data-category-prev]').addEventListener('click', () => navigate(-1));
  carousel.querySelector('[data-category-next]').addEventListener('click', () => navigate(1));
  track.addEventListener('pointerdown', () => {
    advanced = true;
    clearTimeout(timer);
  }, { passive: true });

  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('pointerenter', schedule);
  track.addEventListener('pointerleave', schedule);
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => requestAnimationFrame(schedule));
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);

  new ResizeObserver(update).observe(track);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.35;
    schedule();
  }, { threshold: 0.35 }).observe(track);

  update();
});
