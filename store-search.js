(() => {
  const dialog = document.querySelector('[data-store-search]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const form = dialog.querySelector('[data-search-form]');
  const input = form.querySelector('input[type="search"]');
  const recents = dialog.querySelector('[data-search-recents]');
  const recentList = recents.querySelector('[data-search-recent-list]');
  const storageKey = 'afl-recent-searches';
  const valid = value => typeof value === 'string' && value.trim() && value.length <= 120;
  let history = [];
  let opener;

  try {
    const cached = JSON.parse(sessionStorage.getItem(storageKey));
    if (Array.isArray(cached)) history = cached.filter(valid).slice(0, 4);
  } catch { /* Search remains available without storage. */ }

  function save() {
    try { sessionStorage.setItem(storageKey, JSON.stringify(history)); } catch { /* Keep the current tab state. */ }
  }

  function remember(term) {
    if (!valid(term)) return;
    term = term.trim();
    history = [term, ...history.filter(value => value.toLocaleLowerCase() !== term.toLocaleLowerCase())].slice(0, 4);
    save();
  }

  function renderRecents() {
    recentList.replaceChildren(...history.map(term => {
      const link = document.createElement('a');
      const url = new URL(form.action);
      for (const [name, value] of new FormData(form)) url.searchParams.set(name, value);
      url.searchParams.set(input.name, term);
      link.href = url.href;
      link.dataset.searchTerm = term;
      link.textContent = term;
      return link;
    }));
    recents.hidden = !history.length;
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-search-open]');
    if (!trigger || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = trigger;
    renderRecents();
    dialog.showModal();
    input.focus({ preventScroll: true });
  });
  dialog.querySelector('[data-search-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { opener?.focus({ preventScroll: true }); });
  dialog.querySelector('[data-search-clear]').addEventListener('click', () => {
    history = [];
    save();
    renderRecents();
    input.focus();
  });
  dialog.addEventListener('click', event => remember(event.target.closest('[data-search-term]')?.dataset.searchTerm));
  form.addEventListener('submit', event => {
    input.value = input.value.trim();
    if (!input.value) {
      event.preventDefault();
      input.focus();
      return;
    }
    remember(input.value);
  });
})();
