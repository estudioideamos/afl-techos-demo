if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('store-motion-entered');
      reveals.unobserve(entry.target);
    }
  }, { threshold: 0.2 });

  for (const strip of document.querySelectorAll('[data-store-motion]')) reveals.observe(strip);
}
