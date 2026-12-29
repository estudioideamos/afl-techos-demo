document.querySelectorAll('[data-brand-band]').forEach(band => {
  const toggle = band.querySelector('.brand-band-toggle');
  const glyph = toggle.querySelector('use');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function syncPreference() {
    band.toggleAttribute('data-running', !motion.matches);
    toggle.hidden = motion.matches;
  }

  toggle.addEventListener('click', () => {
    const paused = band.toggleAttribute('data-paused');
    toggle.setAttribute('aria-label', paused ? 'Reproducir carrusel de marcas' : 'Pausar carrusel de marcas');
    glyph.setAttribute('href', paused ? '#play' : '#pause');
  });

  motion.addEventListener('change', syncPreference);
  syncPreference();
});
