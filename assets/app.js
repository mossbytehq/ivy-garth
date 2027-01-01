(function () {
  'use strict';

  const { PHOTOS, LICENCES, CATEGORIES, CONDITIONS, PRODUCTS, photoUrl, photoPage } = window.IVY;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
  const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Formatting ---------- */

  const money = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  const count = (n) => n.toLocaleString('en-US');
  const plural = (n, one, many) => count(n) + ' ' + (n === 1 ? one : many);
  const zoneText = (p) => (p.zone ? `${p.zone[0]}–${p.zone[1]}` : 'Annual');
  const heightText = (p) => `${p.height[0]}–${p.height[1]} in`;

  const icon = {
    close: '<svg class="icon !size-6" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>',
    minus: '<svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10"/></svg>',
    plus: '<svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10M10 5v10"/></svg>'
  };

  function imgTag(key, alt, sizes, cls, eager) {
    const src = (w) => `${photoUrl(key, w)} ${w}w`;
    return `<img src="${photoUrl(key, 500)}" srcset="${[330, 500, 960].map(src).join(', ')}" sizes="${sizes}" alt="${alt}" class="${cls}" style="object-position:${PHOTOS[key][3]}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
  }

  $$('img[data-photo]').forEach((img) => {
    const key = img.dataset.photo;
    if (!('eager' in img.dataset)) img.loading = 'lazy';
    else if (key === 'hero') img.fetchPriority = 'high';
    img.decoding = 'async';
    img.sizes = img.dataset.sizes;
    img.srcset = [500, 960, 1280, 1920].map((w) => `${photoUrl(key, w)} ${w}w`).join(', ');
    img.src = photoUrl(key, 960);
    img.style.objectPosition = PHOTOS[key][3];
  });

  /* ---------- Pricing rules ---------- */

  const LIMITS = { pack: 999, volume: 5000000 };

  // type is 'pack' (quantity = packages) or 'volume' (quantity = seeds)
  function validate(p, type, raw) {
    const text = String(raw).replace(/[,\s]/g, '');
    if (!/^\d+$/.test(text)) return { error: 'Enter a whole number.' };
    const qty = Number(text);
    if (type === 'pack' && qty < 1) return { error: 'Enter at least 1 package.' };
    if (type === 'volume' && qty < p.min) return { error: `Volume pricing starts at ${count(p.min)} seeds for this item.` };
    if (qty > LIMITS[type]) return { error: `For more than ${count(LIMITS[type])}, please contact the seed office.` };
    return { qty };
  }

  function lineTotal(p, type, qty) {
    const cents = type === 'pack' ? qty * Math.round(p.packPrice * 100) : Math.round((qty * Math.round(p.perM * 100)) / 1000);
    return cents / 100;
  }

  const seedsIn = (p, type, qty) => (type === 'pack' ? qty * p.pack : qty);

  // Saving available if a package quantity were ordered at volume pricing instead.
  function volumeSaving(p, packs) {
    const seeds = packs * p.pack;
    if (seeds < p.min || seeds > LIMITS.volume) return null;
    const volume = lineTotal(p, 'volume', seeds);
    const saving = Math.round((lineTotal(p, 'pack', packs) - volume) * 100) / 100;
    return saving > 0 ? { seeds, volume, saving } : null;
  }

  const describe = (p, type, qty) =>
    type === 'pack' ? `${plural(qty, 'package', 'packages')} of ${count(p.pack)} seeds` : `${count(qty)} seeds at volume pricing`;

  /* ---------- Dialogs ---------- */

  const CLOSE_MS = 340;

  function openDialog(dlg) {
    clearTimeout(dlg.closeTimer);
    if (!$('dialog[open]')) document.documentElement.style.setProperty('--scrollbar', window.innerWidth - document.documentElement.clientWidth + 'px');
    if (!dlg.open) dlg.showModal();
    dlg.getBoundingClientRect(); // commit the start position so the transition runs
    dlg.setAttribute('data-open', '');
  }

  function closeDialog(dlg) {
    if (!dlg.open) return Promise.resolve();
    dlg.removeAttribute('data-open');
    return new Promise((done) => {
      dlg.closeTimer = setTimeout(() => { dlg.close(); done(); }, reducedMotion.matches ? 0 : CLOSE_MS);
    });
  }

  $$('dialog').forEach((dlg) => {
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(dlg); });
    dlg.addEventListener('close', () => dlg.removeAttribute('data-open'));
    dlg.addEventListener('mousedown', (e) => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog(dlg);
    });
    dlg.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDialog(dlg); });
  });

  /* ---------- Category links and tiles ---------- */

  const countIn = (id) => PRODUCTS.filter((p) => p.cat === id).length;

  $$('[data-category-links]').forEach((ul) => {
    const kind = ul.dataset.categoryLinks;
    const cls = {
      desktop: 'flex items-baseline justify-between px-6 py-2.5 font-text text-lg transition-colors hover:bg-sage-pale',
      mobile: 'flex items-baseline justify-between border-l-2 border-sage py-3 pl-5',
      footer: 'inline-block py-1.5 text-sage-pale hover:text-white hover:underline'
    }[kind];
    ul.innerHTML = CATEGORIES.map((c) => `<li><a href="#catalogue/${c.id}" data-category="${c.id}" class="${cls}">${c.name}${kind === 'footer' ? '' : `<span class="nums font-sans text-[.9375rem] text-olive-soft">${countIn(c.id)}<span class="sr-only"> sample products</span></span>`}</a></li>`).join('');
  });

  // Image heights step up and down so the row reads like plants of different habit on one bench.
  const TILES = {
    perennials: ['foxglove', 'col-span-2 md:col-span-3 lg:col-span-1', 'aspect-[4/3] md:aspect-[4/5] lg:aspect-[5/9]', 'Foxglove flower spike'],
    annuals: ['cosmos', 'md:col-span-3 lg:col-span-1', 'aspect-[4/5] lg:aspect-[5/7]', 'Pink cosmos flower'],
    herbs: ['basil', 'md:col-span-2 lg:col-span-1', 'aspect-[4/5] lg:aspect-[1/1]', 'Sweet basil foliage'],
    grasses: ['fountain', 'md:col-span-2 lg:col-span-1', 'aspect-[4/5] lg:aspect-[5/8]', 'Fountain grass plumes'],
    vegetables: ['tomato', 'md:col-span-2 lg:col-span-1', 'aspect-[4/5] lg:aspect-[5/6]', 'Ripe tomatoes on the vine']
  };
  $('#category-tiles').innerHTML = CATEGORIES.map((c) => {
    const [photo, span, ratio, alt] = TILES[c.id];
    return `<li class="${span}"><a href="#catalogue/${c.id}" data-category="${c.id}" class="group block">
      <span class="block overflow-hidden ${ratio}">${imgTag(photo, alt, '(min-width:1024px) 20vw, (min-width:768px) 50vw, 100vw', 'size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]')}</span>
      <span class="mt-4 flex items-start justify-between gap-2 border-t border-olive pt-3 font-text text-lg leading-snug sm:text-xl lg:min-h-[4.5rem]">${c.name}
        <svg class="icon mt-1 transition-transform duration-300 group-hover:translate-x-1" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5"/></svg></span></a></li>`;
  }).join('');

  /* ---------- Catalogue state ---------- */

  const state = { cat: 'all', q: '', zone: '', height: '', sort: '', cond: new Set(), view: 'grid' };

  $('#cat-tabs').innerHTML = [{ id: 'all', name: 'All' }, ...CATEGORIES].map((c) =>
    `<button type="button" class="cat-tab" data-tab="${c.id}" aria-pressed="false">${c.name} <span class="nums text-sm font-normal">${c.id === 'all' ? PRODUCTS.length : countIn(c.id)}</span></button>`).join('');

  $('#conditions').innerHTML = '<span class="mr-2 w-full text-[.9375rem] text-olive-soft sm:w-auto">Growing conditions</span>' + CONDITIONS.map((c) =>
    `<button type="button" class="toggle" data-cond="${c.id}" aria-pressed="false">${c.name}</button>`).join('');

  for (let z = 3; z <= 10; z++) $('#f-zone').add(new Option(`Hardy in zone ${z}`, String(z)));
  $('#f-zone').add(new Option('Grown as an annual', 'annual'));

  const normalise = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function matches(p) {
    if (state.cat !== 'all' && p.cat !== state.cat) return false;
    if (state.zone === 'annual' && p.zone) return false;
    if (state.zone && state.zone !== 'annual' && !(p.zone && +state.zone >= p.zone[0] && +state.zone <= p.zone[1])) return false;
    if (state.height) {
      const [lo, hi] = state.height.split('-').map(Number);
      if (p.height[1] < lo || p.height[1] > hi) return false;
    }
    for (const c of state.cond) if (!p.cond.includes(c)) return false;
    if (state.q) {
      const hay = normalise(`${p.name} ${p.latin} ${p.no} ${p.no.replace('-', '')} ${catName(p.cat)}`);
      if (!normalise(state.q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w))) return false;
    }
    return true;
  }

  const SORTS = {
    name: (a, b) => a.name.localeCompare(b.name),
    pack: (a, b) => a.packPrice - b.packPrice,
    vol: (a, b) => a.perM - b.perM
  };

  const card = (p) => `
    <li class="group relative flex flex-col">
      <div class="aspect-[4/5] overflow-hidden bg-sage-pale">${imgTag(p.photo, '', '(min-width:1280px) 22vw, (min-width:768px) 31vw, 47vw', 'size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]')}</div>
      <p class="nums mt-4 text-sm text-olive-soft">${p.no}</p>
      <h3 class="mt-0.5 font-text text-lg leading-snug sm:text-xl"><button type="button" data-product="${p.id}" class="text-left after:absolute after:inset-0 group-hover:text-terra-ink">${p.name}</button></h3>
      <p class="font-text text-[.9375rem] text-olive-soft italic">${p.latin}</p>
      <dl class="nums mt-auto pt-4 text-[.9375rem]">
        <div class="flex flex-wrap justify-between gap-x-3 border-t border-line py-2"><dt class="text-olive-soft">${count(p.pack)} seeds</dt><dd class="font-semibold">${money(p.packPrice)}</dd></div>
        <div class="flex flex-wrap justify-between gap-x-3 border-t border-line py-2"><dt class="text-olive-soft">Per 1,000, from ${count(p.min)}</dt><dd class="font-semibold">${money(p.perM)}</dd></div>
      </dl>
    </li>`;

  const row = (p) => `
    <tr class="border-b border-line align-middle max-lg:grid max-lg:grid-cols-[4.5rem_1fr] max-lg:gap-x-4 max-lg:py-5">
      <td class="lg:w-16 lg:py-2.5 lg:pr-4 max-lg:row-span-2">${imgTag(p.photo, '', '72px', 'aspect-square w-full object-cover lg:size-14')}</td>
      <th scope="row" class="text-left font-normal lg:pr-4"><button type="button" data-product="${p.id}" class="min-h-11 text-left"><span class="block font-text text-lg leading-snug underline decoration-transparent underline-offset-4 transition-colors hover:decoration-terra">${p.name}</span><span class="block font-text text-sm text-olive-soft italic">${p.latin}</span></button></th>
      <td class="nums text-[.9375rem] whitespace-nowrap max-lg:hidden lg:pr-4">${p.no}</td>
      <td class="nums text-[.9375rem] max-lg:hidden lg:pr-4">${zoneText(p)}</td>
      <td class="nums text-[.9375rem] whitespace-nowrap max-xl:hidden lg:pr-4">${heightText(p)}</td>
      <td class="nums text-[.9375rem] text-olive-soft lg:hidden">${p.no} · ${p.zone ? 'Zones ' + zoneText(p) : 'Annual'} · ${heightText(p)}</td>
      <td class="nums whitespace-nowrap max-lg:col-span-2 max-lg:mt-3 max-lg:flex max-lg:justify-between lg:pr-4"><span class="text-olive-soft lg:hidden">Standard package</span><span><b class="font-semibold">${money(p.packPrice)}</b> <span class="text-sm text-olive-soft">/ ${count(p.pack)}</span></span></td>
      <td class="nums whitespace-nowrap max-lg:col-span-2 max-lg:mt-1 max-lg:flex max-lg:justify-between lg:pr-4"><span class="text-olive-soft lg:hidden">Volume per 1,000</span><span><b class="font-semibold">${money(p.perM)}</b> <span class="text-sm text-olive-soft">min ${count(p.min)}</span></span></td>
      <td class="max-lg:col-span-2 max-lg:mt-4 lg:py-2.5">
        <form data-quick="${p.id}" novalidate class="joined flex lg:justify-end">
          <label class="sr-only" for="qt-${p.id}">Pricing type for ${p.name}</label>
          <select id="qt-${p.id}" name="type" class="field !h-11 !w-[7.75rem] !pr-8 text-[.9375rem] max-lg:flex-1"><option value="pack">Packages</option><option value="volume">Seeds</option></select>
          <label class="sr-only" for="qq-${p.id}">Quantity for ${p.name}</label>
          <input id="qq-${p.id}" name="qty" inputmode="numeric" autocomplete="off" value="1" aria-describedby="qe-${p.id}" class="field nums -ml-px !h-11 !w-[5.5rem] text-right text-[.9375rem]">
          <button type="submit" class="btn btn-solid !min-h-11 !px-4 !py-0 text-[.9375rem]">Add<span class="sr-only"> ${p.name}</span></button>
        </form>
        <p id="qe-${p.id}" class="error mt-1.5 lg:text-right empty:hidden" role="alert"></p>
      </td>
    </tr>`;

  const GRID_BATCH = 12; // fills complete rows at 2, 3 and 4 columns
  let gridList = [];
  let gridShown = 0;

  function updateLoadMore() {
    $('#grid-progress').textContent = `Showing ${gridShown} of ${gridList.length}`;
    $('#load-more').hidden = gridShown >= gridList.length;
  }

  function loadMore() {
    const first = gridShown;
    const next = gridList.slice(first, first + GRID_BATCH);
    $('#results').insertAdjacentHTML('beforeend', next.map(card).join(''));
    gridShown += next.length;
    updateLoadMore();
    // Keep keyboard users in place: move to the first product that was just added.
    $$('#results [data-product]')[first].focus({ preventScroll: true });
  }

  function render() {
    let list = PRODUCTS.filter(matches);
    if (state.sort) list = list.slice().sort(SORTS[state.sort]);

    $$('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === state.cat)));
    const tabs = $('#cat-tabs');
    const active = $('[aria-pressed="true"]', tabs);
    tabs.scrollTo({ left: active.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - active.offsetWidth) / 2 });
    $$('[data-cond]').forEach((b) => b.setAttribute('aria-pressed', String(state.cond.has(b.dataset.cond))));
    $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
    const extra = (state.zone ? 1 : 0) + (state.height ? 1 : 0) + state.cond.size;
    $('#filter-count').textContent = extra ? `(${extra})` : '';
    $('#clear').hidden = !(extra || state.q || state.cat !== 'all');
    $('#result-count').textContent = list.length === PRODUCTS.length ? `${list.length} sample products` : `${list.length} of ${PRODUCTS.length} sample products match`;

    const wrap = $('#results-wrap');
    if (!list.length) {
      wrap.innerHTML = '<div id="results"><div class="border border-line bg-ivory px-6 py-16 text-center"><h3 class="font-display text-3xl">No sample products match</h3><p class="mx-auto mt-2 max-w-[44ch] text-olive-soft">Try a shorter plant name, or remove a filter to widen the results.</p><button type="button" data-clear class="btn btn-line mt-6">Clear all filters</button></div></div>';
    } else if (state.view === 'grid') {
      gridList = list;
      gridShown = Math.min(GRID_BATCH, list.length);
      wrap.innerHTML = `<ul id="results" class="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6 lg:gap-y-14 xl:grid-cols-4">${list.slice(0, gridShown).map(card).join('')}</ul>${list.length > GRID_BATCH ? '<div class="mt-12 flex flex-col items-center gap-4 border-t border-line pt-8"><p id="grid-progress" role="status" class="nums text-olive-soft"></p><button type="button" id="load-more" class="btn btn-line w-full sm:w-auto sm:min-w-56">Load more</button></div>' : ''}`;
      if (list.length > GRID_BATCH) updateLoadMore();
    } else {
      wrap.innerHTML = `<table class="w-full max-lg:block"><caption class="sr-only">Sample wholesale seed products with prices and quick order controls</caption>
        <thead class="max-lg:hidden"><tr class="border-b border-olive text-left text-[.9375rem] [&>th]:pr-4 [&>th]:pb-3 [&>th]:font-semibold"><th scope="col"><span class="sr-only">Photo</span></th><th scope="col">Plant</th><th scope="col">Item no.</th><th scope="col">Zone</th><th scope="col" class="max-xl:hidden">Height</th><th scope="col">Standard package</th><th scope="col">Volume per 1,000</th><th scope="col" class="!pr-0 text-right">Add to request</th></tr></thead>
        <tbody id="results" class="max-lg:block max-lg:border-t max-lg:border-line">${list.map(row).join('')}</tbody></table>`;
    }
  }

  function setCategory(id) {
    state.cat = id;
    const hash = id === 'all' ? '#catalogue' : `#catalogue/${id}`;
    if (location.hash !== hash) history.replaceState(null, '', hash);
    render();
  }

  function clearFilters() {
    Object.assign(state, { q: '', zone: '', height: '' });
    state.cond.clear();
    $('#search').value = $('#f-zone').value = $('#f-height').value = '';
    setCategory('all');
    $('#search').focus({ preventScroll: true });
  }

  const scrollToEl = (el) => el.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });

  $('#cat-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    setCategory(b.dataset.tab);
  });
  let searchTimer;
  $('#search').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.q = e.target.value.trim(); render(); }, 120);
  });
  [['#f-zone', 'zone'], ['#f-height', 'height'], ['#f-sort', 'sort']].forEach(([sel, key]) =>
    $(sel).addEventListener('change', (e) => { state[key] = e.target.value; render(); }));
  $('#conditions').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cond]');
    if (!b) return;
    const id = b.dataset.cond;
    if (!state.cond.delete(id)) state.cond.add(id);
    render();
  });
  $$('[data-view]').forEach((b) => b.addEventListener('click', () => { state.view = b.dataset.view; render(); }));
  $('#clear').addEventListener('click', clearFilters);

  $('#filter-toggle').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    $('#filters').classList.toggle('hidden', !open);
    $('#filters').classList.toggle('grid', open);
    $('#conditions').classList.toggle('hidden', !open);
    $('#conditions').classList.toggle('flex', open);
  });

  const results = $('#results-wrap');
  results.addEventListener('click', (e) => {
    if (e.target.closest('[data-clear]')) return clearFilters();
    if (e.target.closest('#load-more')) return loadMore();
    const b = e.target.closest('[data-product]');
    if (b) openProduct(b.dataset.product);
  });
  results.addEventListener('change', (e) => {
    const form = e.target.closest('[data-quick]');
    if (!form || e.target.name !== 'type') return;
    const p = byId.get(form.dataset.quick);
    form.elements.qty.value = e.target.value === 'pack' ? '1' : count(p.min);
    showError(form.elements.qty, $('#qe-' + p.id), '');
  });
  results.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const p = byId.get(form.dataset.quick);
    const type = form.elements.type.value;
    const input = form.elements.qty;
    const res = validate(p, type, input.value);
    const error = res.error || addToBasket(p, type, res.qty);
    showError(input, $('#qe-' + p.id), error || '');
    if (error) return input.focus();
    input.value = count(res.qty);
    toast(`${p.name}: ${describe(p, type, res.qty)} added`);
  });

  function showError(input, el, message) {
    input.setAttribute('aria-invalid', String(Boolean(message)));
    el.textContent = message;
  }

  /* ---------- Product drawer ---------- */

  const drawer = $('#product-drawer');
  let current = null; // { p, type }

  const spec = (term, value) => `<div class="border-t border-line py-3"><dt class="text-[.9375rem] text-olive-soft">${term}</dt><dd>${value}</dd></div>`;

  function openProduct(id, type = 'pack', qty) {
    const p = byId.get(id);
    current = { p, type };
    drawer.innerHTML = `
      <div class="sticky top-0 z-10 flex h-0 justify-end"><button type="button" data-close class="mt-3 mr-3 inline-flex size-11 shrink-0 items-center justify-center border border-line bg-ivory transition-colors hover:bg-sage-pale" aria-label="Close product details">${icon.close}</button></div>
      <div class="relative">
        ${imgTag(p.photo, `${p.name}, ${p.latin}`, '(min-width:640px) 576px, 100vw', 'aspect-[16/10] w-full object-cover', true)}
      </div>
      <div class="px-5 pt-7 pb-10 sm:px-8">
        <p class="nums text-[.9375rem] text-olive-soft">${catName(p.cat)}, sample item ${p.no}</p>
        <h2 id="pd-name" class="mt-1 font-display text-[2.5rem] leading-tight">${p.name}</h2>
        <p class="font-text text-lg text-olive-soft italic">${p.latin}</p>

        <form id="pd-form" novalidate class="mt-7">
          <fieldset>
            <legend class="font-text text-xl">Choose how to buy</legend>
            <div class="nums mt-3 grid gap-3 xs:grid-cols-2">
              <label class="price-row cursor-pointer"><span class="flex items-center gap-2.5 font-semibold"><input type="radio" name="type" value="pack" class="size-4 accent-olive outline-none">Standard package</span>
                <span class="mt-2 block text-2xl font-semibold">${money(p.packPrice)}</span><span class="block text-[.9375rem] text-olive-soft">per package of ${count(p.pack)} seeds</span></label>
              <label class="price-row cursor-pointer"><span class="flex items-center gap-2.5 font-semibold"><input type="radio" name="type" value="volume" class="size-4 accent-olive outline-none">Volume pricing</span>
                <span class="mt-2 block text-2xl font-semibold">${money(p.perM)}</span><span class="block text-[.9375rem] text-olive-soft">per 1,000 seeds, minimum ${count(p.min)}</span></label>
            </div>
          </fieldset>
          <div class="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <label for="pd-qty" id="pd-qty-label" class="mb-1.5 block text-[.9375rem] font-medium"></label>
              <div class="joined flex">
                <button type="button" data-step="-1" class="inline-flex size-12 items-center justify-center border border-olive/35 transition-colors hover:bg-sage-pale" aria-label="Decrease quantity">${icon.minus}</button>
                <input id="pd-qty" inputmode="numeric" autocomplete="off" aria-describedby="pd-error" class="field nums -mx-px !w-28 text-center">
                <button type="button" data-step="1" class="inline-flex size-12 items-center justify-center border border-olive/35 transition-colors hover:bg-sage-pale" aria-label="Increase quantity">${icon.plus}</button>
              </div>
            </div>
            <div class="nums text-right" aria-live="polite"><span class="block text-[.9375rem] text-olive-soft">Estimated total</span><span id="pd-total" class="block text-3xl leading-tight font-semibold"></span></div>
          </div>
          <p id="pd-error" class="error mt-2" role="alert"></p>
          <div id="pd-compare" class="nums mt-3 text-[.9375rem]"></div>
          <button type="submit" class="btn btn-solid mt-4 w-full">Add to order request</button>
          <div id="pd-added" role="status" class="mt-3"></div>
          <p class="mt-3 text-[.9375rem] text-olive-soft">Sample pricing for demonstration. Staff confirm final pricing and availability.</p>
        </form>

        <h3 class="mt-10 font-text text-xl">Growing information</h3>
        <dl class="nums mt-3 grid grid-cols-2 gap-x-6">
          ${spec('Hardiness', p.zone ? `USDA zones ${zoneText(p)}` : 'Grown as an annual')}
          ${spec('Plant height', heightText(p))}
          ${spec('Conditions', p.cond.map((c) => CONDITIONS.find((x) => x.id === c).name).join(', '))}
          ${spec('Season', p.season)}
        </dl>
        <h3 class="mt-7 font-text text-xl">Germination guidance</h3>
        <dl class="nums mt-3 grid grid-cols-2 gap-x-6">
          ${spec('Media temperature', p.temp)}
          ${spec('Days to emerge', p.days)}
          ${spec('Light and cover', p.light)}
          ${spec('Sow to finished plug', p.plug)}
        </dl>
        <p class="border-t border-line pt-4">${p.note}</p>
        <h3 class="mt-7 font-text text-xl">Package sizes</h3>
        <p class="nums mt-2">Standard package of ${count(p.pack)} seeds, or any seed count from ${count(p.min)} at volume pricing.</p>
      </div>`;
    setType(type, qty);
    openDialog(drawer);
    drawer.scrollTop = 0;
  }

  function setType(type, qty) {
    const { p } = current;
    current.type = type;
    $(`input[value="${type}"]`, drawer).checked = true;
    $('#pd-qty-label').textContent = type === 'pack' ? 'Number of packages' : 'Number of seeds';
    $('#pd-qty').value = count(qty || (type === 'pack' ? 1 : p.min));
    updateTotals();
  }

  function updateTotals() {
    const { p, type } = current;
    const res = validate(p, type, $('#pd-qty').value);
    showError($('#pd-qty'), $('#pd-error'), res.error || '');
    $('#pd-total').textContent = res.error ? '–' : money(lineTotal(p, type, res.qty));
    $('#pd-added').textContent = '';
    const cmp = $('#pd-compare');
    cmp.innerHTML = '';
    if (res.error) return;
    if (type === 'pack') {
      const s = volumeSaving(p, res.qty);
      cmp.innerHTML = s
        ? `<p class="bg-sage-pale px-4 py-3">${count(s.seeds)} seeds at volume pricing would be ${money(s.volume)}, which is ${money(s.saving)} less. <button type="button" id="pd-switch" class="link py-1" data-seeds="${s.seeds}">Switch to volume</button></p>`
        : `<p class="text-olive-soft">${count(seedsIn(p, type, res.qty))} seeds in total.</p>`;
    } else {
      const packs = Math.ceil(res.qty / p.pack);
      cmp.innerHTML = `<p class="text-olive-soft">As standard packages: ${count(packs)} × ${count(p.pack)} seeds = ${money(lineTotal(p, 'pack', packs))}.</p>`;
    }
  }

  drawer.addEventListener('change', (e) => { if (e.target.name === 'type') setType(e.target.value); });
  drawer.addEventListener('input', (e) => { if (e.target.id === 'pd-qty') updateTotals(); });
  drawer.addEventListener('focusout', (e) => {
    if (e.target.id !== 'pd-qty') return;
    const res = validate(current.p, current.type, e.target.value);
    if (!res.error) e.target.value = count(res.qty);
  });
  drawer.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    if (step) {
      const input = $('#pd-qty');
      input.value = count(stepQty(current.p, current.type, input.value, Number(step.dataset.step)));
      return updateTotals();
    }
    const sw = e.target.closest('#pd-switch');
    if (sw) {
      setType('volume', Number(sw.dataset.seeds));
      $('input[value="volume"]', drawer).focus();
    }
    if (e.target.closest('[data-view-basket]')) closeDialog(drawer).then(openBasket);
  });
  drawer.addEventListener('submit', (e) => {
    e.preventDefault();
    const { p, type } = current;
    const res = validate(p, type, $('#pd-qty').value);
    const error = res.error || addToBasket(p, type, res.qty);
    if (error) {
      showError($('#pd-qty'), $('#pd-error'), error);
      return $('#pd-qty').focus();
    }
    $('#pd-added').innerHTML = `<p class="flex flex-wrap items-center justify-between gap-x-4 border-l-4 border-sage py-1 pl-4"><span>Added ${describe(p, type, res.qty)}.</span><button type="button" data-view-basket class="link py-2">View order request</button></p>`;
  });

  function stepQty(p, type, raw, dir) {
    const floor = type === 'pack' ? 1 : p.min;
    const size = type === 'pack' ? 1 : 1000;
    const now = Number(String(raw).replace(/[,\s]/g, ''));
    if (!Number.isInteger(now) || now < floor) return floor;
    return Math.min(LIMITS[type], Math.max(floor, now + dir * size));
  }

  $('#try-example').addEventListener('click', () => openProduct('s1101', 'pack', 4));

  /* ---------- Order request basket ---------- */

  const STORE = 'ivy-garth-concept-basket';
  let basket = loadBasket(); // [{ id, type, qty }], kept in this browser tab only

  function loadBasket() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE)) || [];
      return saved.filter((l) => byId.has(l.id) && (l.type === 'pack' || l.type === 'volume') && !validate(byId.get(l.id), l.type, l.qty).error);
    } catch (err) { return []; }
  }

  function commit() {
    try { sessionStorage.setItem(STORE, JSON.stringify(basket)); } catch (err) { /* storage blocked: basket lasts until reload */ }
    $$('[data-basket-count]').forEach((el) => { el.textContent = basket.length; });
    renderBasket();
  }

  const findLine = (id, type) => basket.find((l) => l.id === id && l.type === type);
  const basketTotal = () => basket.reduce((cents, l) => cents + Math.round(lineTotal(byId.get(l.id), l.type, l.qty) * 100), 0) / 100;

  // Returns an error message, or undefined on success.
  function addToBasket(p, type, qty) {
    const line = findLine(p.id, type);
    const res = validate(p, type, qty + (line ? line.qty : 0));
    if (res.error) return res.error;
    if (line) line.qty = res.qty;
    else basket.push({ id: p.id, type, qty });
    commit();
  }

  const basketDlg = $('#basket-drawer');
  function openBasket() { renderBasket(); openDialog(basketDlg); }

  function renderBasket() {
    const focusKey = basketDlg.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const lines = $('#basket-lines');
    const foot = $('#basket-foot');

    if (!basket.length) {
      lines.innerHTML = '<div class="py-16"><p class="font-display text-3xl leading-tight">Nothing here yet</p><p class="mt-3 max-w-[40ch] text-olive-soft">Add seed from the catalogue and it will be listed here with quantities, pricing type and an estimated total.</p><a href="#catalogue" data-category="all" class="btn btn-solid mt-7">Browse the catalogue</a></div>';
      foot.hidden = true;
      return;
    }
    foot.hidden = false;

    lines.innerHTML = `<ul class="divide-y divide-line">${basket.map((l) => {
      const p = byId.get(l.id);
      const key = `${l.id}:${l.type}`;
      const saving = l.type === 'pack' ? volumeSaving(p, l.qty) : null;
      return `<li class="py-6" data-line="${key}">
        <div class="grid grid-cols-[4.5rem_1fr_auto] gap-x-4">
          ${imgTag(p.photo, '', '72px', 'aspect-square w-full object-cover')}
          <div><h3 class="font-text text-lg leading-snug">${p.name}</h3><p class="nums text-[.9375rem] text-olive-soft">${p.no}</p>
            <p class="nums mt-0.5 text-[.9375rem]">${l.type === 'pack' ? `Standard package, ${money(p.packPrice)} per ${count(p.pack)}` : `Volume pricing, ${money(p.perM)} per 1,000`}</p></div>
          <p class="nums text-lg font-semibold">${money(lineTotal(p, l.type, l.qty))}</p>
        </div>
        <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div class="joined flex items-center">
            <button type="button" data-line-step="-1" data-key="${key}:dec" class="inline-flex size-11 items-center justify-center border border-olive/35 transition-colors hover:bg-sage-pale disabled:opacity-40" aria-label="Decrease ${p.name}"${l.qty <= (l.type === 'pack' ? 1 : p.min) ? ' disabled' : ''}>${icon.minus}</button>
            <label class="sr-only" for="bq-${key}">${l.type === 'pack' ? 'Packages' : 'Seeds'} of ${p.name}</label>
            <input id="bq-${key}" data-line-qty data-key="${key}:qty" inputmode="numeric" autocomplete="off" value="${count(l.qty)}" class="field nums -mx-px !h-11 !w-24 text-center" aria-describedby="be-${key}">
            <button type="button" data-line-step="1" data-key="${key}:inc" class="inline-flex size-11 items-center justify-center border border-olive/35 transition-colors hover:bg-sage-pale" aria-label="Increase ${p.name}">${icon.plus}</button>
            <span class="ml-3 text-[.9375rem] text-olive-soft">${l.type === 'pack' ? (l.qty === 1 ? 'package' : 'packages') : 'seeds'}</span>
          </div>
          <button type="button" data-remove data-key="${key}:remove" class="link py-2 text-[.9375rem]">Remove<span class="sr-only"> ${p.name}</span></button>
        </div>
        <p id="be-${key}" class="error mt-2 empty:hidden" role="alert"></p>
        ${saving ? `<p class="nums mt-3 bg-sage-pale px-4 py-2.5 text-[.9375rem]">${count(saving.seeds)} seeds at volume pricing: ${money(saving.volume)}, saving ${money(saving.saving)}. <button type="button" data-to-volume data-key="${key}:switch" class="link py-1">Switch</button></p>` : ''}
      </li>`;
    }).join('')}</ul>`;

    foot.innerHTML = `
      <div class="nums flex items-baseline justify-between"><p class="text-lg">Estimated subtotal</p><p class="text-3xl font-semibold" id="basket-total">${money(basketTotal())}</p></div>
      <p class="mt-2 text-[.9375rem] text-olive-soft">This is an estimate, not an order. Ivy Garth staff must confirm final pricing and availability. Shipping and tax are not included.</p>
      <button type="button" id="preview" class="btn btn-solid mt-4 w-full">Preview order enquiry</button>`;

    if (focusKey) {
      const el = $(`[data-key="${focusKey}"]`, basketDlg);
      (el && !el.disabled ? el : $('[data-close]', basketDlg)).focus();
    }
  }

  const announce = (text) => { $('#basket-live').textContent = text; };

  function lineFrom(el) {
    const [id, type] = el.closest('[data-line]').dataset.line.split(':');
    return { line: findLine(id, type), p: byId.get(id) };
  }

  basketDlg.addEventListener('click', (e) => {
    if (e.target.closest('#preview')) return openEnquiry();
    const step = e.target.closest('[data-line-step]');
    if (step) {
      const { line, p } = lineFrom(step);
      line.qty = stepQty(p, line.type, line.qty, Number(step.dataset.lineStep));
      commit();
      announce(`${p.name}: ${describe(p, line.type, line.qty)}. Estimated subtotal ${money(basketTotal())}`);
    } else if (e.target.closest('[data-remove]')) {
      const { line, p } = lineFrom(e.target);
      basket.splice(basket.indexOf(line), 1);
      commit();
      $('[data-close]', basketDlg).focus();
      announce(`${p.name} removed`);
    } else if (e.target.closest('[data-to-volume]')) {
      const { line, p } = lineFrom(e.target);
      const existing = findLine(p.id, 'volume');
      const res = validate(p, 'volume', line.qty * p.pack + (existing ? existing.qty : 0));
      if (res.error) { $(`[id="be-${p.id}:pack"]`).textContent = res.error; return; }
      if (existing) {
        existing.qty = res.qty;
        basket.splice(basket.indexOf(line), 1);
      } else {
        Object.assign(line, { type: 'volume', qty: res.qty });
      }
      commit();
      $(`[data-key="${p.id}:volume:qty"]`, basketDlg).focus();
      announce(`${p.name} switched to volume pricing. Estimated subtotal ${money(basketTotal())}`);
    }
  });

  basketDlg.addEventListener('change', (e) => {
    if (!e.target.matches('[data-line-qty]')) return;
    const { line, p } = lineFrom(e.target);
    const res = validate(p, line.type, e.target.value);
    if (!res.error) {
      line.qty = res.qty;
      // Let focus settle on whatever was clicked before the list is redrawn.
      return void setTimeout(commit, 0);
    }
    e.target.value = count(line.qty);
    e.target.setAttribute('aria-invalid', 'true');
    $(`[id="be-${line.id}:${line.type}"]`).textContent = `${res.error} Quantity kept at ${count(line.qty)}.`;
  });

  $$('[data-open-basket]').forEach((b) => b.addEventListener('click', () => { hideToast(); closeNav(); openBasket(); }));

  /* ---------- Enquiry preview ---------- */

  const enquiry = $('#enquiry');

  function enquiryText() {
    return ['WHOLESALE ORDER ENQUIRY (concept preview, sample data)', '',
      ...basket.map((l) => {
        const p = byId.get(l.id);
        return `${p.no}  ${p.name} (${p.latin})\n    ${describe(p, l.type, l.qty)}: ${money(lineTotal(p, l.type, l.qty))}`;
      }), '',
      `Estimated subtotal: ${money(basketTotal())}`,
      'Estimate only. Staff must confirm final pricing and availability.'].join('\n');
  }

  function openEnquiry() {
    enquiry.innerHTML = `<div class="p-6 sm:p-10">
      <div class="flex items-start justify-between gap-4">
        <h2 id="enquiry-title" class="font-display text-4xl leading-tight">Order enquiry preview</h2>
        <button type="button" data-close class="icon-btn -mt-1 -mr-2" aria-label="Close enquiry preview">${icon.close}</button>
      </div>
      <p class="mt-2 max-w-[60ch] text-olive-soft">This is what the seed office would receive. On a live site, the grower’s business name, contact details and delivery address would be added here.</p>
      <ul class="nums mt-7 border-y border-olive">${basket.map((l) => {
        const p = byId.get(l.id);
        return `<li class="grid grid-cols-[1fr_auto] gap-x-6 border-b border-line py-4 last:border-0 sm:grid-cols-[5rem_1fr_auto]"><span class="text-olive-soft max-sm:col-span-2">${p.no}</span><span><span class="block font-text text-lg leading-snug">${p.name}</span><span class="block text-[.9375rem] text-olive-soft">${describe(p, l.type, l.qty)}</span></span><span class="font-semibold">${money(lineTotal(p, l.type, l.qty))}</span></li>`;
      }).join('')}</ul>
      <div class="nums mt-4 flex items-baseline justify-between"><p class="text-lg">Estimated subtotal</p><p class="text-3xl font-semibold">${money(basketTotal())}</p></div>
      <p class="mt-6 bg-sage-pale p-4">Staff must confirm final pricing and availability before this becomes an order. Sending is switched off in this concept: nothing leaves your browser and no payment is taken.</p>
      <div class="mt-6 flex flex-col gap-3 sm:flex-row"><button type="button" id="copy" class="btn btn-solid">Copy summary</button><button type="button" data-close class="btn btn-line">Back to order request</button></div>
      <p id="copy-status" role="status" class="mt-3 text-[.9375rem]"></p>
    </div>`;
    openDialog(enquiry);
    enquiry.scrollTop = 0;
  }

  enquiry.addEventListener('click', async (e) => {
    if (!e.target.closest('#copy')) return;
    const text = enquiryText();
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      enquiry.append(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (err2) { /* reported below */ }
      ta.remove();
      $('#copy').focus();
    }
    $('#copy-status').textContent = ok ? 'Summary copied to your clipboard.' : 'Your browser blocked copying. Select the text above to copy it.';
  });

  /* ---------- Toast ---------- */

  let toastTimer;
  function toast(text) {
    clearTimeout(toastTimer);
    $('#toast-text').textContent = text;
    $('#toast').classList.add('is-open');
    toastTimer = setTimeout(hideToast, 6000);
  }
  function hideToast() { $('#toast').classList.remove('is-open'); }

  /* ---------- Navigation ---------- */

  const catTrigger = $('#cat-trigger');
  const catMenu = $('#cat-menu');
  function toggleCatMenu(open) {
    catTrigger.setAttribute('aria-expanded', String(open));
    catMenu.classList.toggle('is-open', open);
  }
  const catMenuOpen = () => catTrigger.getAttribute('aria-expanded') === 'true';
  const menuLinks = $$('a', catMenu);

  catTrigger.addEventListener('click', () => toggleCatMenu(!catMenuOpen()));
  $('#cat-dropdown').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    if (!catMenuOpen()) toggleCatMenu(true);
    const i = menuLinks.indexOf(document.activeElement);
    const step = e.key === 'ArrowDown' ? 1 : -1;
    const next = i < 0 ? (step > 0 ? 0 : menuLinks.length - 1) : (i + step + menuLinks.length) % menuLinks.length;
    menuLinks[next].focus();
  });
  $('#cat-dropdown').addEventListener('focusout', (e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) toggleCatMenu(false);
  });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#cat-dropdown')) toggleCatMenu(false); });

  const navToggle = $('#nav-toggle');
  const mobileNav = $('#mobile-nav');
  const header = $('#site-header');
  const navOpen = () => navToggle.getAttribute('aria-expanded') === 'true';

  function setNav(open) {
    if (open) document.documentElement.style.setProperty('--header-bottom', header.getBoundingClientRect().bottom + 'px');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileNav.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('nav-open', open);
    $('#main').inert = open;
    $('footer').inert = open;
  }
  function closeNav() { if (navOpen()) setNav(false); }

  navToggle.addEventListener('click', () => setNav(!navOpen()));
  $('#mobile-cat-trigger').addEventListener('click', (e) => {
    const open = e.currentTarget.getAttribute('aria-expanded') !== 'true';
    e.currentTarget.setAttribute('aria-expanded', String(open));
    $('#mobile-cats').classList.toggle('is-open', open);
  });
  window.matchMedia('(min-width: 64rem)').addEventListener('change', closeNav);

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (catMenuOpen()) {
      const inside = $('#cat-dropdown').contains(document.activeElement);
      toggleCatMenu(false);
      if (inside) catTrigger.focus();
    }
    if (navOpen()) { closeNav(); navToggle.focus(); }
  });

  // One handler for every in-page link: closes menus and drawers, applies category filters, then scrolls.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    const hash = a.getAttribute('href');
    e.preventDefault();
    toggleCatMenu(false);
    closeNav();
    const dlg = a.closest('dialog');
    const go = () => {
      if (location.hash !== hash) history.pushState(null, '', hash === '#top' ? location.pathname + location.search : hash);
      if (a.dataset.category) {
        state.cat = a.dataset.category;
        render();
      }
      if (hash === '#top') return window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      const target = $(hash.split('/')[0]);
      scrollToEl(target);
      if (!target.hasAttribute('tabindex')) { target.tabIndex = -1; target.style.outline = 'none'; }
      target.focus({ preventScroll: true });
    };
    if (dlg) closeDialog(dlg).then(go); else go();
  });

  function fromHash() {
    const [base, cat] = location.hash.split('/');
    if (base !== '#catalogue') return false;
    state.cat = CATEGORIES.some((c) => c.id === cat) ? cat : 'all';
    return Boolean(cat);
  }
  window.addEventListener('popstate', () => {
    const isFilter = fromHash();
    render();
    if (isFilter) scrollToEl($('#catalogue'));
  });

  /* ---------- Seed quantity calculator ---------- */

  function calculate() {
    const read = (id) => String($(id).value).replace(/[,\s%]/g, '');
    const plants = read('#c-plants');
    const germ = read('#c-germ');
    const okPlants = /^\d+$/.test(plants) && +plants >= 1 && +plants <= 10000000;
    const okGerm = /^\d+$/.test(germ) && +germ >= 1 && +germ <= 100;
    $('#c-plants').setAttribute('aria-invalid', String(!okPlants));
    $('#c-germ').setAttribute('aria-invalid', String(!okGerm));
    $('#c-error').textContent = !okPlants ? 'Enter how many plants you need, as a whole number.' : !okGerm ? 'Enter a germination rate from 1 to 100.' : '';
    if (!okPlants || !okGerm) {
      $('#c-seeds').textContent = '–';
      $('#c-detail').textContent = '';
      return;
    }
    const tray = +$('#c-tray').value;
    const seeds = Math.ceil((+plants * 100) / +germ);
    $('#c-seeds').textContent = count(seeds);
    $('#c-detail').textContent = `Fills ${plural(Math.ceil(seeds / tray), 'tray', 'trays')} of ${tray} cells for about ${plural(+plants, 'finished plant', 'finished plants')}.`;
  }
  $('#calc').addEventListener('input', calculate);
  $('#calc').addEventListener('submit', (e) => e.preventDefault());

  /* ---------- Photo credits ---------- */

  $('#credits-list').innerHTML = Object.keys(PHOTOS).map((key) => {
    const [, author, licence, , subject] = PHOTOS[key];
    const url = LICENCES[licence];
    return `<li class="flex flex-wrap justify-between gap-x-6 gap-y-0.5 py-3"><span><a class="link" href="${photoPage(key)}" rel="noopener">${subject}</a> by ${author}</span>${url ? `<a class="underline underline-offset-4 hover:text-terra-ink" href="${url}" rel="license noopener">${licence}</a>` : `<span>${licence}</span>`}</li>`;
  }).join('');
  $('#open-credits').addEventListener('click', () => openDialog($('#credits')));

  /* ---------- Start ---------- */

  const deepLinked = fromHash();
  render();
  commit();
  calculate();
  if (deepLinked) window.addEventListener('load', () => $('#catalogue').scrollIntoView({ behavior: 'auto' }));
})();
