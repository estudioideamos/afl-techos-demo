function enhanceStoreSelect(select, index) {
  const label = select.labels?.[0];
  const sorting = select.matches('#catalog-sort, .woocommerce-ordering select.orderby');
  const fieldName = sorting ? 'Ordenar por' : (label?.textContent.trim() || 'Presentación');
  const wrapper = document.createElement('div');
  const trigger = document.createElement('button');
  const menu = document.createElement('div');
  const value = document.createElement('span');
  const menuId = 'afl-select-options-' + index;
  let active = -1;
  let open = false;
  let search = '';
  let lastSearch = 0;

  wrapper.className = sorting ? 'afl-select afl-sort' : 'afl-select';
  trigger.type = 'button';
  trigger.className = 'afl-select-trigger';
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-controls', menuId);
  trigger.setAttribute('aria-expanded', 'false');
  value.className = 'afl-select-value';
  if (sorting) {
    trigger.insertAdjacentHTML('beforeend', '<span class="afl-sort-icon"><svg aria-hidden="true"><use href="#sliders"/></svg></span>');
    const copy = document.createElement('span');
    copy.className = 'afl-sort-copy';
    const caption = document.createElement('span');
    caption.className = 'afl-sort-caption';
    caption.textContent = 'Ordenar por';
    copy.append(caption, value);
    trigger.append(copy);
  } else {
    trigger.append(value);
  }
  trigger.insertAdjacentHTML('beforeend', '<svg class="afl-select-chevron" aria-hidden="true"><use href="#chevron-down"/></svg>');
  menu.className = 'afl-select-options';
  menu.id = menuId;
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('aria-label', fieldName);
  menu.hidden = true;
  wrapper.append(trigger, menu);
  select.after(wrapper);
  select.classList.add('afl-select-native');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');

  const colorOption = /^colou?r\b/i.test(fieldName);
  const palette = {
    'blanco nieve': '#f3f3f1',
    'gris pizarra': '#535d67',
    'rojo teja': '#a84033',
    'verde ingles': '#284d3c',
    'negro': '#20252b',
    'gris silver': '#a4aab0',
    'azul grafito': '#26364d',
    'azul millenium': '#44678e',
    'azul peugeot': '#314e74',
    'azul estandard': '#34577e',
    'blanco opalino': '#f2efdd',
    'fume (bronce)': '#83654c',
    'cristal': 'transparent'
  };
  const normalize = text => text.toLocaleLowerCase('es-AR').normalize('NFD').replace(/\p{M}/gu, '').trim();
  const sortLabels = {
    menu_order: 'Predeterminado',
    popularity: 'Más populares',
    rating: 'Mejor valorados',
    date: 'Más recientes',
    price: 'Precio de menor a mayor',
    'price-desc': 'Precio de mayor a menor'
  };
  const optionText = option =>
    (sorting && Object.hasOwn(sortLabels, option?.value) ? sortLabels[option.value] : option?.textContent.trim()) || 'Elegí una opción';

  function writeOption(target, option) {
    const text = optionText(option);
    target.replaceChildren();
    const color = colorOption && palette[normalize(text)];
    if (color) {
      const swatch = document.createElement('span');
      swatch.className = 'afl-select-swatch';
      swatch.style.backgroundColor = color;
      swatch.setAttribute('aria-hidden', 'true');
      target.append(swatch);
    }
    const title = document.createElement('span');
    title.textContent = text;
    target.append(title);
  }

  function setActive(optionIndex, scroll = true) {
    menu.children[active]?.removeAttribute('data-active');
    active = optionIndex;
    const row = menu.children[active];
    if (!row) {
      trigger.removeAttribute('aria-activedescendant');
      return;
    }
    row.setAttribute('data-active', '');
    trigger.setAttribute('aria-activedescendant', row.id);
    if (scroll) {
      if (row.offsetTop < menu.scrollTop) menu.scrollTop = row.offsetTop;
      if (row.offsetTop + row.offsetHeight > menu.scrollTop + menu.clientHeight) {
        menu.scrollTop = row.offsetTop + row.offsetHeight - menu.clientHeight;
      }
    }
  }

  function sync() {
    const options = [...select.options];
    value.toggleAttribute('data-placeholder', !select.value);
    writeOption(value, options[select.selectedIndex]);
    trigger.setAttribute('aria-label', fieldName + ': ' + value.textContent);
    trigger.disabled = select.disabled;

    if (!open) return;
    const previousIndex = active;
    menu.replaceChildren(...options.map((option, i) => {
      const row = document.createElement('div');
      row.className = 'afl-select-option';
      row.id = menuId + '-' + i;
      row.dataset.optionIndex = String(i);
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(option.selected));
      if (option.disabled) row.setAttribute('aria-disabled', 'true');
      writeOption(row, option);
      if (sorting) row.insertAdjacentHTML('beforeend', '<svg class="afl-sort-check" aria-hidden="true"><use href="#check"/></svg>');
      return row;
    }));
    active = -1;
    setActive(menu.children[previousIndex]?.getAttribute('aria-disabled') === null
      ? previousIndex
      : Math.max(0, select.selectedIndex));
  }

  function position() {
    const rect = trigger.getBoundingClientRect();
    const above = rect.top;
    const below = window.innerHeight - rect.bottom;
    const up = below < Math.min(menu.scrollHeight + 12, 248) && above > below;
    wrapper.toggleAttribute('data-open-up', up);
    menu.style.maxHeight = Math.max(90, Math.min(290, (up ? above : below) - 13)) + 'px';
  }

  function show() {
    if (trigger.disabled) return;
    open = true;
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    sync();
    position();
    setActive(active);
  }

  function close() {
    if (!open) return;
    open = false;
    menu.hidden = true;
    menu.replaceChildren();
    active = -1;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.removeAttribute('aria-activedescendant');
  }

  function choose(optionIndex) {
    const option = select.options[optionIndex];
    if (!option || option.disabled) return;
    close();
    if (select.selectedIndex !== optionIndex) {
      select.selectedIndex = optionIndex;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    sync();
  }

  function move(direction) {
    const options = [...select.options];
    for (let i = active + direction; i >= 0 && i < options.length; i += direction) {
      if (!options[i].disabled) {
        setActive(i);
        return;
      }
    }
  }

  trigger.addEventListener('click', () => open ? close() : show());
  trigger.addEventListener('blur', close);
  trigger.addEventListener('keydown', event => {
    const key = event.key;
    if (key === 'Tab') return;
    if (key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(key)) {
      event.preventDefault();
      if (!open) {
        show();
        return;
      }
      if (key === 'ArrowDown') move(1);
      else if (key === 'ArrowUp') move(-1);
      else if (key === 'Home' || key === 'End') {
        const options = [...select.options];
        const index = key === 'Home'
          ? options.findIndex(option => !option.disabled)
          : options.findLastIndex(option => !option.disabled);
        if (index >= 0) setActive(index);
      } else choose(active);
    } else if (key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey) {
      event.preventDefault();
      if (!open) show();
      const now = performance.now();
      search = (now - lastSearch < 670 ? search : '') + normalize(key);
      lastSearch = now;
      const index = [...select.options].findIndex(option => !option.disabled && option.value && normalize(optionText(option)).startsWith(search));
      if (index >= 0) setActive(index);
    }
  });

  menu.addEventListener('mousedown', event => event.preventDefault());
  menu.addEventListener('click', event => {
    const row = event.target.closest('[data-option-index]');
    if (row) choose(Number(row.dataset.optionIndex));
  });

  document.addEventListener('pointerdown', event => {
    if (!wrapper.contains(event.target)) close();
  }, { passive: true });

  window.addEventListener('resize', () => { if (open) position(); }, { passive: true });
  select.addEventListener('change', sync);
  select.addEventListener('invalid', event => {
    event.preventDefault();
    trigger.focus();
    show();
  });
  new MutationObserver(sync).observe(select, { childList: true, subtree: true, attributes: true });

  const form = select.closest('form.variations_form');
  if (form && window.jQuery) {
    window.jQuery(form).on('woocommerce_update_variation_values reset_data change', () => queueMicrotask(sync));
  }

  label?.addEventListener('click', event => {
    if (event.target.closest('.afl-select')) return;
    event.preventDefault();
    trigger.focus();
  });
  sync();
}

document.querySelectorAll(
  '.afl-product-buy .variations select, .item-buy .variant-picker select, .woocommerce-ordering select.orderby, #catalog-sort'
).forEach(enhanceStoreSelect);
