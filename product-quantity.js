function enhanceProductQuantity(input) {
  const group = input.closest('.quantity');
  const control = document.createElement('div');
  const decrease = document.createElement('button');
  const increase = document.createElement('button');

  control.className = 'afl-quantity-control';
  decrease.type = increase.type = 'button';
  decrease.className = 'afl-quantity-step afl-quantity-decrease';
  increase.className = 'afl-quantity-step afl-quantity-increase';
  decrease.setAttribute('aria-label', 'Disminuir cantidad');
  increase.setAttribute('aria-label', 'Aumentar cantidad');
  decrease.innerHTML = '<svg aria-hidden="true"><use href="#minus"/></svg>';
  increase.innerHTML = '<svg aria-hidden="true"><use href="#plus"/></svg>';

  const label = input.labels?.[0];
  if (label && !label.classList.contains('screen-reader-text')) {
    label.classList.add('afl-quantity-label');
  } else {
    const caption = document.createElement('span');
    caption.className = 'afl-quantity-label';
    caption.setAttribute('aria-hidden', 'true');
    caption.textContent = 'Cantidad';
    input.before(caption);
  }

  input.before(control);
  control.append(decrease, input, increase);
  group.classList.add('afl-quantity');

  function nextValue(direction) {
    if (input.disabled || input.readOnly) return input.value;
    const preview = input.cloneNode();
    preview.value = input.value;
    if (preview.step === 'any') preview.step = '1';

    if (direction > 0) preview.stepUp();
    else preview.stepDown();

    return preview.value;
  }

  function update() {
    decrease.setAttribute('aria-disabled', String(nextValue(-1) === input.value));
    increase.setAttribute('aria-disabled', String(nextValue(1) === input.value));
  }

  function change(direction) {
    const value = nextValue(direction);
    if (value === input.value) return;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    update();
  }

  decrease.addEventListener('click', () => change(-1));
  increase.addEventListener('click', () => change(1));
  input.addEventListener('input', update);
  input.addEventListener('change', update);
  input.form?.addEventListener('reset', () => queueMicrotask(update));
  new MutationObserver(update).observe(input, {
    attributeFilter: ['min', 'max', 'step', 'value', 'readonly', 'disabled']
  });
  if (input.form && window.jQuery) {
    window.jQuery(input.form).on('show_variation hide_variation reset_data', () => queueMicrotask(update));
  }

  update();
}

document.querySelectorAll('.afl-product-buy .quantity input[type="number"], .item-buy .quantity input[type="number"]')
  .forEach(enhanceProductQuantity);
