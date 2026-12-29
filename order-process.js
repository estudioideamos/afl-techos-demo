for (const process of document.querySelectorAll('.order-process')) {
  const photo = process.querySelector('figure img');
  const caption = process.querySelector('figcaption [data-process-caption]');
  const counter = process.querySelector('[data-process-index]');
  const steps = [...process.querySelectorAll('.process-step')];
  photo.addEventListener('load', () => photo.classList.add('process-zoom'));

  for (const [index, step] of steps.entries()) {
    step.addEventListener('toggle', () => {
      if (!step.open) return;
      const next = new URL(step.dataset.processImage, location.href).href;
      if (photo.src !== next) {
        photo.classList.remove('process-zoom');
        photo.alt = step.dataset.processAlt;
        photo.src = next;
      }
      caption.textContent = step.dataset.processCaption;
      counter.textContent = String(index + 1).padStart(2, '0');
    });
  }
}
