const footerGlow = document.querySelector('.editorial-footer');
const glowMotion = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');

if (footerGlow) {
  footerGlow.addEventListener('pointermove', event => {
    if (!glowMotion.matches || event.pointerType === 'touch') return;
    const bounds = footerGlow.getBoundingClientRect();
    footerGlow.style.setProperty('--glow-x', `${event.clientX - bounds.left}px`);
    footerGlow.style.setProperty('--glow-y', `${event.clientY - bounds.top}px`);
    footerGlow.setAttribute('data-glow-active', '');
  }, { passive: true });

  const clearGlow = () => {
    footerGlow.removeAttribute('data-glow-active');
    footerGlow.style.removeProperty('--glow-x');
    footerGlow.style.removeProperty('--glow-y');
  };
  footerGlow.addEventListener('pointerleave', clearGlow);
  glowMotion.addEventListener('change', clearGlow);
}

for (const year of document.querySelectorAll('[data-copyright-year]')) {
  year.textContent = new Intl.DateTimeFormat('es-AR', { year: 'numeric', timeZone: 'America/Argentina/Buenos_Aires' }).format();
}
