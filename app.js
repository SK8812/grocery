// Namma Maligai — Smart Household Grocery List Builder
(function () {
  'use strict';

  const STORAGE_KEY = 'namma_maligai_state_v1';

  // Application state
  const state = {
    catalog: [],
    list: [], // { id, catalogId, nameEn, nameTa, category, image, qty, unit, note, checked }
    customer: { ...window.DEFAULT_CUSTOMER_INFO },
    activeCategory: 'all',
    searchQuery: '',
    langMode: 'both', // 'both' | 'en' | 'ta'
    mobileTab: 'catalog', // 'catalog' | 'list'
    cardDrafts: {}, // catalogId -> { qty, unit }
    showCustomerEditor: false,
    lastExportDataUrl: null,
    lastExportCanvases: []
  };

  // Safe localStorage helpers
  function loadState() {
    let saved = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (e) {
      saved = null;
    }

    if (saved && Array.isArray(saved.catalog) && saved.catalog.length > 0) {
      state.catalog = saved.catalog;
      state.list = Array.isArray(saved.list) ? saved.list : [];
      state.customer = saved.customer ? { ...window.DEFAULT_CUSTOMER_INFO, ...saved.customer } : { ...window.DEFAULT_CUSTOMER_INFO };
      state.langMode = saved.langMode || 'both';
    } else {
      state.catalog = window.INITIAL_CATALOG.map(item => ({ ...item }));
      state.list = buildDefaultListFromCatalog();
      state.customer = { ...window.DEFAULT_CUSTOMER_INFO };
    }

    // Initialize draft qty/unit per catalog card
    state.catalog.forEach(item => {
      state.cardDrafts[item.id] = { qty: item.defaultQty, unit: item.defaultUnit };
    });
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        catalog: state.catalog,
        list: state.list,
        customer: state.customer,
        langMode: state.langMode
      }));
    } catch (e) {
      // Ignore storage quota / sandbox restrictions
    }
  }

  function buildDefaultListFromCatalog() {
    return window.INITIAL_CATALOG
      .filter(item => item.inDefaultList)
      .map(item => ({
        id: 'li_' + item.id,
        catalogId: item.id,
        nameEn: item.nameEn,
        nameTa: item.nameTa,
        category: item.category,
        image: item.image,
        qty: item.defaultQty,
        unit: item.defaultUnit,
        note: item.note || '',
        checked: false
      }));
  }

  // Utilities
  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatQty(qty, unit) {
    const num = Number(qty);
    const clean = Number.isFinite(num)
      ? (Number.isInteger(num) ? String(num) : String(parseFloat(num.toFixed(2))))
      : '1';
    return `${clean} ${unit}`;
  }

  function getCategoryMeta(catId) {
    return window.GROCERY_CATEGORIES.find(c => c.id === catId) || window.GROCERY_CATEGORIES[0];
  }

  function getDisplayName(item) {
    if (state.langMode === 'ta' && item.nameTa) return item.nameTa;
    if (state.langMode === 'en') return item.nameEn;
    return item.nameTa ? `${item.nameEn} · ${item.nameTa}` : item.nameEn;
  }

  function getExportDateString() {
    const d = new Date();
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function getFileDateStamp() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function computeTotals() {
    let totalGrams = 0;
    let totalMl = 0;
    let totalUnits = 0;
    let checkedCount = 0;

    state.list.forEach(item => {
      if (item.checked) checkedCount++;
      const q = parseFloat(item.qty) || 0;
      if (item.unit === 'kg') totalGrams += q * 1000;
      else if (item.unit === 'g') totalGrams += q;
      else if (item.unit === 'L') totalMl += q * 1000;
      else if (item.unit === 'ml') totalMl += q;
      else totalUnits += q;
    });

    const kgDisplay = totalGrams >= 1000
      ? `${parseFloat((totalGrams / 1000).toFixed(2))} kg`
      : (totalGrams > 0 ? `${Math.round(totalGrams)} g` : '0 kg');

    const lDisplay = totalMl >= 1000
      ? `${parseFloat((totalMl / 1000).toFixed(2))} L`
      : (totalMl > 0 ? `${Math.round(totalMl)} ml` : '0 L');

    return {
      totalItems: state.list.length,
      checkedCount,
      kgDisplay,
      lDisplay,
      totalUnits: Math.round(totalUnits)
    };
  }

  // Toast notification
  let toastTimer = null;
  function showToast(message, type = 'success') {
    const el = document.getElementById('toastContainer');
    if (!el) return;
    const bg = type === 'error' ? 'bg-red-700' : type === 'info' ? 'bg-slate-800' : 'bg-emerald-900';
    el.innerHTML = `
      <div class="toast-enter fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 ${bg} text-white px-4 py-2.5 rounded-full shadow-xl text-sm font-medium max-w-[92vw]">
        <i data-lucide="${type === 'error' ? 'alert-circle' : 'check-circle-2'}" class="w-4 h-4 shrink-0 text-amber-300"></i>
        <span class="truncate">${escHtml(message)}</span>
      </div>`;
    refreshIcons();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.innerHTML = '';
    }, 2800);
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // --- Rendering Functions ---
  function renderAll() {
    renderCategoryPills();
    renderCatalog();
    renderListPanel();
    renderMobileBadges();
    updateLangButtons();
    refreshIcons();
  }

  function updateLangButtons() {
    document.querySelectorAll('[data-lang-btn]').forEach(btn => {
      const mode = btn.getAttribute('data-lang-btn');
      const active = mode === state.langMode;
      btn.className = active
        ? 'px-2.5 py-1 text-xs font-semibold rounded-md bg-emerald-800 text-white shadow-sm transition'
        : 'px-2.5 py-1 text-xs font-medium rounded-md text-emerald-900 hover:bg-emerald-100 transition';
    });
  }

  function renderCategoryPills() {
    const container = document.getElementById('categoryPills');
    if (!container) return;

    const counts = { all: state.catalog.length };
    state.catalog.forEach(item => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });

    container.innerHTML = window.GROCERY_CATEGORIES.map(cat => {
      const active = state.activeCategory === cat.id;
      const label = state.langMode === 'ta' ? cat.labelTa : cat.labelEn;
      return `
        <button type="button" data-cat-id="${cat.id}"
          class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition border ${
            active
              ? 'bg-emerald-900 text-white border-emerald-900 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/60'
          }">
          <i data-lucide="${cat.icon}" class="w-3.5 h-3.5"></i>
          <span>${escHtml(label)}</span>
          <span class="ml-0.5 text-[11px] px-1.5 py-0.2 rounded-full ${active ? 'bg-emerald-700 text-emerald-50' : 'bg-slate-100 text-slate-500'}">${counts[cat.id] || 0}</span>
        </button>
      `;
    }).join('');
  }

  function renderCatalog() {
    const grid = document.getElementById('catalogGrid');
    const countLabel = document.getElementById('catalogCountLabel');
    if (!grid) return;

    const q = state.searchQuery.trim().toLowerCase();
    const filtered = state.catalog.filter(item => {
      const catMatch = state.activeCategory === 'all' || item.category === state.activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.nameEn.toLowerCase().includes(q) ||
        (item.nameTa && item.nameTa.toLowerCase().includes(q)) ||
        (item.note && item.note.toLowerCase().includes(q))
      );
    });

    if (countLabel) {
      countLabel.textContent = `Showing ${filtered.length} of ${state.catalog.length} items`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
          <div class="w-12 h-12 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
            <i data-lucide="search-x" class="w-6 h-6"></i>
          </div>
          <p class="font-semibold text-slate-800">No matching grocery items found</p>
          <p class="text-sm text-slate-500 mt-1">Try another search term or add it as a custom item.</p>
          <button type="button" id="emptyAddCustomBtn" class="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 transition">
            <i data-lucide="plus" class="w-4 h-4"></i> Add "${escHtml(state.searchQuery || 'Custom Item')}"
          </button>
        </div>
      `;
      return;
    }

    const listMap = new Map();
    state.list.forEach(li => {
      if (li.catalogId) listMap.set(li.catalogId, li);
    });

    grid.innerHTML = filtered.map(item => {
      const inList = listMap.get(item.id);
      const draft = state.cardDrafts[item.id] || { qty: item.defaultQty, unit: item.defaultUnit };
      const unitGroup = (window.UNIT_OPTIONS.find(u => u.value === draft.unit) || {}).group || 'weight';
      const presets = window.QUICK_PRESETS[unitGroup] || window.QUICK_PRESETS.weight;
      const catMeta = getCategoryMeta(item.category);

      return `
        <article class="product-card bg-white rounded-2xl border ${inList ? 'border-emerald-500 ring-1 ring-emerald-500/20' : 'border-slate-200/90'} overflow-hidden flex flex-col">
          <div class="relative aspect-[4/3] bg-stone-100 overflow-hidden">
            <img src="${escHtml(item.image)}" alt="${escHtml(item.nameEn)}" loading="lazy"
              class="w-full h-full object-cover" />
            <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/92 backdrop-blur text-emerald-950 shadow-sm">
              ${escHtml(catMeta.labelEn)}
            </span>
            ${inList ? `
              <span class="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-700 text-white shadow-sm">
                <i data-lucide="check" class="w-3 h-3"></i> ${escHtml(formatQty(inList.qty, inList.unit))}
              </span>
            ` : ''}
          </div>

          <div class="p-3.5 flex-1 flex flex-col justify-between gap-3">
            <div>
              <h3 class="font-bold text-slate-900 text-sm leading-snug">
                ${state.langMode === 'ta' && item.nameTa ? escHtml(item.nameTa) : escHtml(item.nameEn)}
              </h3>
              ${state.langMode === 'both' && item.nameTa ? `
                <p class="text-xs text-emerald-800/90 font-medium mt-0.5">${escHtml(item.nameTa)}</p>
              ` : ''}
              ${item.note ? `
                <span class="inline-block mt-1.5 text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/70 font-medium">
                  ${escHtml(item.note)}
                </span>
              ` : ''}
            </div>

            <div class="space-y-2 pt-1 border-t border-slate-100">
              <!-- Quick weight/qty chips -->
              <div class="flex flex-wrap gap-1">
                ${presets.slice(0, 4).map(p => {
                  const isSel = Number(draft.qty) === p.qty && draft.unit === p.unit;
                  return `
                    <button type="button" data-preset-item="${item.id}" data-preset-qty="${p.qty}" data-preset-unit="${p.unit}"
                      class="px-2 py-0.5 rounded-md text-[11px] font-semibold border transition ${
                        isSel
                          ? 'bg-amber-100 border-amber-400 text-amber-900'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-emerald-50 hover:border-emerald-300'
                      }">${p.label}</button>`;
                }).join('')}
              </div>

              <!-- Qty stepper + Unit selector -->
              <div class="flex items-center gap-1.5">
                <div class="flex items-center border border-slate-200 rounded-lg bg-slate-50 overflow-hidden flex-1">
                  <button type="button" data-card-dec="${item.id}" class="px-2 py-1.5 text-slate-600 hover:bg-slate-200 transition font-bold text-sm" aria-label="Decrease quantity">−</button>
                  <input type="number" step="any" min="0.1" data-card-qty="${item.id}" value="${draft.qty}"
                    class="w-full min-w-[36px] text-center text-xs font-bold bg-transparent text-slate-900 focus:outline-none py-1.5" aria-label="Quantity" />
                  <button type="button" data-card-inc="${item.id}" class="px-2 py-1.5 text-slate-600 hover:bg-slate-200 transition font-bold text-sm" aria-label="Increase quantity">+</button>
                </div>
                <select data-card-unit="${item.id}" aria-label="Unit"
                  class="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-800 focus:outline-none focus:border-emerald-600">
                  ${window.UNIT_OPTIONS.map(u => `<option value="${u.value}" ${draft.unit === u.value ? 'selected' : ''}>${u.value}</option>`).join('')}
                </select>
              </div>

              <!-- Add / Update Button -->
              <button type="button" data-add-item="${item.id}"
                class="w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  inList
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100'
                    : 'bg-emerald-900 text-white hover:bg-emerald-800 shadow-sm'
                }">
                <i data-lucide="${inList ? 'refresh-cw' : 'plus-circle'}" class="w-3.5 h-3.5"></i>
                <span>${inList ? 'Update in List' : 'Add to List'}</span>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderListPanel() {
    const itemsEl = document.getElementById('groceryListItems');
    const summaryEl = document.getElementById('listSummaryBar');
    const headerBadge = document.getElementById('listHeaderCount');
    const custSection = document.getElementById('customerDetailsBody');
    const custToggleIcon = document.getElementById('customerToggleIcon');
    if (!itemsEl) return;

    const totals = computeTotals();
    if (headerBadge) headerBadge.textContent = `${totals.totalItems} items`;

    if (summaryEl) {
      summaryEl.innerHTML = `
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="bg-emerald-50/90 rounded-xl p-2 border border-emerald-100">
            <div class="text-[10px] uppercase tracking-wide font-semibold text-emerald-800">Items</div>
            <div class="text-sm font-extrabold text-emerald-950">${totals.totalItems}</div>
          </div>
          <div class="bg-amber-50/90 rounded-xl p-2 border border-amber-100">
            <div class="text-[10px] uppercase tracking-wide font-semibold text-amber-800">Weight</div>
            <div class="text-sm font-extrabold text-amber-950">${totals.kgDisplay}</div>
          </div>
          <div class="bg-sky-50/90 rounded-xl p-2 border border-sky-100">
            <div class="text-[10px] uppercase tracking-wide font-semibold text-sky-800">Liquids</div>
            <div class="text-sm font-extrabold text-sky-950">${totals.lDisplay}</div>
          </div>
        </div>
      `;
    }

    if (custSection) {
      custSection.classList.toggle('hidden', !state.showCustomerEditor);
    }
    if (custToggleIcon) {
      custToggleIcon.style.transform = state.showCustomerEditor ? 'rotate(180deg)' : 'rotate(0deg)';
    }

    // Sync customer input values if not currently focused
    const nameInp = document.getElementById('custNameInput');
    const idInp = document.getElementById('custIdInput');
    const phoneInp = document.getElementById('custPhoneInput');
    const incCheck = document.getElementById('custIncludeCheck');
    if (nameInp && document.activeElement !== nameInp) nameInp.value = state.customer.name || '';
    if (idInp && document.activeElement !== idInp) idInp.value = state.customer.customerId || '';
    if (phoneInp && document.activeElement !== phoneInp) phoneInp.value = state.customer.phone || '';
    if (incCheck) incCheck.checked = !!state.customer.includeInExport;

    if (state.list.length === 0) {
      itemsEl.innerHTML = `
        <div class="py-10 px-4 text-center">
          <div class="w-12 h-12 mx-auto rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
            <i data-lucide="shopping-basket" class="w-6 h-6"></i>
          </div>
          <p class="font-semibold text-slate-800 text-sm">Your grocery list is empty</p>
          <p class="text-xs text-slate-500 mt-1">Pick items from the catalog or load your saved 33-item household list.</p>
          <button type="button" id="loadSampleEmptyBtn" class="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 transition shadow-sm">
            <i data-lucide="sparkles" class="w-3.5 h-3.5"></i> Load 33-Item Household List
          </button>
        </div>
      `;
      return;
    }

    itemsEl.innerHTML = state.list.map((item, idx) => `
      <div class="flex items-start gap-2.5 p-2.5 rounded-xl border ${item.checked ? 'bg-slate-50/80 border-slate-200/70 opacity-75' : 'bg-white border-slate-200/90 hover:border-emerald-200'} transition">
        <button type="button" data-list-toggle="${item.id}" aria-label="Mark item checked"
          class="mt-1 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
            item.checked ? 'bg-emerald-700 border-emerald-700 text-white' : 'border-slate-300 bg-white hover:border-emerald-500'
          }">
          ${item.checked ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : ''}
        </button>

        <img src="${escHtml(item.image)}" alt="${escHtml(item.nameEn)}"
          class="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-100 mt-0.5" />

        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-1">
            <div class="min-w-0">
              <p class="text-xs font-bold text-slate-900 truncate ${item.checked ? 'line-through text-slate-500' : ''}">
                <span class="text-slate-400 font-semibold mr-1">${idx + 1}.</span>${escHtml(state.langMode === 'ta' && item.nameTa ? item.nameTa : item.nameEn)}
              </p>
              ${state.langMode === 'both' && item.nameTa ? `<p class="text-[11px] text-emerald-800 truncate">${escHtml(item.nameTa)}</p>` : ''}
              ${item.note ? `<span class="inline-block text-[10px] text-amber-800 bg-amber-50 px-1.5 py-0.2 rounded mt-0.5">${escHtml(item.note)}</span>` : ''}
            </div>
            <button type="button" data-list-remove="${item.id}" aria-label="Remove item"
              class="p-1 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition shrink-0">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>

          <div class="mt-2 flex items-center gap-1.5">
            <div class="flex items-center border border-slate-200 rounded-md bg-slate-50 overflow-hidden">
              <button type="button" data-list-dec="${item.id}" class="px-1.5 py-0.5 text-xs font-bold text-slate-600 hover:bg-slate-200">−</button>
              <input type="number" step="any" min="0.1" data-list-qty="${item.id}" value="${item.qty}"
                class="w-12 text-center text-xs font-bold bg-transparent text-slate-900 focus:outline-none py-0.5" />
              <button type="button" data-list-inc="${item.id}" class="px-1.5 py-0.5 text-xs font-bold text-slate-600 hover:bg-slate-200">+</button>
            </div>
            <select data-list-unit="${item.id}"
              class="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-md px-1.5 py-0.5 text-slate-800 focus:outline-none">
              ${window.UNIT_OPTIONS.map(u => `<option value="${u.value}" ${item.unit === u.value ? 'selected' : ''}>${u.value}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
    `).join('');
  }

  function renderMobileBadges() {
    const mobCount = document.getElementById('mobileListCount');
    if (mobCount) mobCount.textContent = String(state.list.length);

    const catCol = document.getElementById('catalogColumn');
    const listCol = document.getElementById('listColumn');
    const tabCat = document.getElementById('mobileTabCatalog');
    const tabList = document.getElementById('mobileTabList');

    if (catCol && listCol) {
      if (state.mobileTab === 'catalog') {
        catCol.classList.remove('hidden', 'lg:block');
        listCol.classList.add('hidden', 'lg:block');
      } else {
        listCol.classList.remove('hidden', 'lg:block');
        catCol.classList.add('hidden', 'lg:block');
      }
    }
    if (tabCat && tabList) {
      tabCat.className = state.mobileTab === 'catalog'
        ? 'flex-1 py-2.5 text-xs font-bold rounded-xl bg-emerald-900 text-white flex items-center justify-center gap-1.5 shadow-sm'
        : 'flex-1 py-2.5 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100 flex items-center justify-center gap-1.5';
      tabList.className = state.mobileTab === 'list'
        ? 'flex-1 py-2.5 text-xs font-bold rounded-xl bg-emerald-900 text-white flex items-center justify-center gap-1.5 shadow-sm'
        : 'flex-1 py-2.5 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100 flex items-center justify-center gap-1.5';
    }
  }

  // --- Mutations ---
  function stepValue(current, unit, delta) {
    const num = parseFloat(current) || 0;
    let step = 1;
    if (unit === 'g' || unit === 'ml') step = num >= 500 ? 250 : 50;
    else if (unit === 'kg' || unit === 'L') step = 0.5;
    const next = Math.max(unit === 'g' || unit === 'ml' ? 50 : 0.25, parseFloat((num + delta * step).toFixed(2)));
    return next;
  }

  function addOrUpdateFromCatalog(catalogId) {
    const prod = state.catalog.find(c => c.id === catalogId);
    if (!prod) return;
    const draft = state.cardDrafts[catalogId] || { qty: prod.defaultQty, unit: prod.defaultUnit };
    const qty = Math.max(0.1, parseFloat(draft.qty) || 1);
    const unit = draft.unit || prod.defaultUnit;

    const existing = state.list.find(li => li.catalogId === catalogId);
    if (existing) {
      existing.qty = qty;
      existing.unit = unit;
      showToast(`Updated ${prod.nameEn} (${formatQty(qty, unit)})`);
    } else {
      state.list.push({
        id: 'li_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        catalogId: prod.id,
        nameEn: prod.nameEn,
        nameTa: prod.nameTa,
        category: prod.category,
        image: prod.image,
        qty,
        unit,
        note: prod.note || '',
        checked: false
      });
      showToast(`Added ${prod.nameEn} (${formatQty(qty, unit)})`);
    }
    saveState();
    renderAll();
  }

  // --- Formatted Plain Text Builder (for WhatsApp & Copy) ---
  function buildShareText() {
    const totals = computeTotals();
    const lines = [];
    lines.push('🛒 *HOUSEHOLD GROCERY LIST*');
    lines.push(`📅 Date: ${getExportDateString()}`);

    if (state.customer.includeInExport) {
      const meta = [];
      if (state.customer.name) meta.push(`👤 ${state.customer.name}`);
      if (state.customer.customerId) meta.push(`🆔 ID: ${state.customer.customerId}`);
      if (state.customer.phone) meta.push(`📞 ${state.customer.phone}`);
      if (meta.length) lines.push(meta.join(' | '));
    }

    lines.push('────────────────────');
    state.list.forEach((item, i) => {
      const checkMark = item.checked ? '✅ ' : '';
      const name = getDisplayName(item);
      const notePart = item.note ? ` (${item.note})` : '';
      lines.push(`${i + 1}. ${checkMark}${name} — *${formatQty(item.qty, item.unit)}*${notePart}`);
    });
    lines.push('────────────────────');
    lines.push(`📦 Total: ${totals.totalItems} items | Weight: ${totals.kgDisplay} | Liquids: ${totals.lDisplay}`);
    return lines.join('\n');
  }

  // --- High-DPI Canvas Renderer (for crisp PNG Image & Tamil-safe A4 PDF) ---
  function renderListToCanvas() {
    const scale = 2; // Retina crispness
    const width = 900;
    const padX = 48;
    const rowHeight = 46;
    const headerHeight = state.customer.includeInExport ? 172 : 128;
    const tableHeaderHeight = 42;
    const footerHeight = 90;
    const rowsCount = Math.max(1, state.list.length);
    const height = headerHeight + tableHeaderHeight + rowsCount * rowHeight + footerHeight + 36;

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // Background
    ctx.fillStyle = '#FAFAF7';
    ctx.fillRect(0, 0, width, height);

    // Top emerald banner
    const grad = ctx.createLinearGradient(0, 0, width, headerHeight);
    grad.addColorStop(0, '#0F4C3A');
    grad.addColorStop(1, '#14634C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, headerHeight);

    // Accent amber stripe
    ctx.fillStyle = '#D97706';
    ctx.fillRect(0, headerHeight - 5, width, 5);

    // Title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px Inter, "Noto Sans Tamil", sans-serif';
    ctx.fillText('HOUSEHOLD GROCERY LIST', padX, 54);

    ctx.fillStyle = '#A7F3D0';
    ctx.font = '600 15px Inter, "Noto Sans Tamil", sans-serif';
    ctx.fillText('வீட்டு மளிகை சாமான்கள் பட்டியல்', padX, 82);

    // Date badge on right
    const dateStr = getExportDateString();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    roundRect(ctx, width - padX - 180, 30, 180, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DATE', width - padX - 90, 48);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.fillText(dateStr, width - padX - 90, 66);
    ctx.textAlign = 'left';

    // Customer details bar
    if (state.customer.includeInExport) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      roundRect(ctx, padX, 102, width - padX * 2, 46, 10);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 14px Inter, sans-serif';
      const parts = [];
      if (state.customer.name) parts.push(`Name: ${state.customer.name}`);
      if (state.customer.customerId) parts.push(`ID: ${state.customer.customerId}`);
      if (state.customer.phone) parts.push(`Cell: ${state.customer.phone}`);
      ctx.fillText(parts.join('    |    ') || 'Household Order', padX + 18, 130);
    }

    // Table header
    let y = headerHeight + 20;
    ctx.fillStyle = '#E6F2EE';
    roundRect(ctx, padX, y, width - padX * 2, tableHeaderHeight, 10);
    ctx.fill();

    ctx.fillStyle = '#0F4C3A';
    ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText('#', padX + 16, y + 26);
    ctx.fillText('ITEM NAME (ENGLISH / TAMIL)', padX + 56, y + 26);
    ctx.fillText('NOTES / SIZE', padX + 530, y + 26);
    ctx.textAlign = 'right';
    ctx.fillText('QUANTITY', width - padX - 18, y + 26);
    ctx.textAlign = 'left';

    y += tableHeaderHeight + 4;

    // Rows
    state.list.forEach((item, index) => {
      if (index % 2 === 1) {
        ctx.fillStyle = '#F3F4F1';
        roundRect(ctx, padX, y, width - padX * 2, rowHeight - 2, 6);
        ctx.fill();
      } else {
        ctx.fillStyle = '#FFFFFF';
        roundRect(ctx, padX, y, width - padX * 2, rowHeight - 2, 6);
        ctx.fill();
      }

      // Serial number
      ctx.fillStyle = '#6B7280';
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.fillText(String(index + 1), padX + 16, y + 28);

      // Item name
      ctx.fillStyle = item.checked ? '#9CA3AF' : '#111827';
      ctx.font = 'bold 14px Inter, "Noto Sans Tamil", sans-serif';
      const primaryTitle = state.langMode === 'ta' && item.nameTa ? item.nameTa : item.nameEn;
      const secondaryTitle = state.langMode === 'both' && item.nameTa ? item.nameTa : '';

      if (secondaryTitle) {
        ctx.fillText(truncateText(ctx, primaryTitle, 445), padX + 56, y + 20);
        ctx.fillStyle = '#0F4C3A';
        ctx.font = '500 12px "Noto Sans Tamil", Inter, sans-serif';
        ctx.fillText(truncateText(ctx, secondaryTitle, 445), padX + 56, y + 37);
      } else {
        ctx.fillText(truncateText(ctx, primaryTitle, 445), padX + 56, y + 28);
      }

      // Note
      if (item.note) {
        ctx.fillStyle = '#92400E';
        ctx.font = '600 12px Inter, sans-serif';
        ctx.fillText(truncateText(ctx, item.note, 130), padX + 530, y + 28);
      }

      // Qty pill
      const qtyText = formatQty(item.qty, item.unit);
      ctx.fillStyle = '#FEF3C7';
      roundRect(ctx, width - padX - 118, y + 9, 102, 28, 8);
      ctx.fill();
      ctx.fillStyle = '#92400E';
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(qtyText, width - padX - 67, y + 28);
      ctx.textAlign = 'left';

      y += rowHeight;
    });

    // Footer summary card
    y += 14;
    const totals = computeTotals();
    ctx.fillStyle = '#0F4C3A';
    roundRect(ctx, padX, y, width - padX * 2, 58, 12);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px Inter, sans-serif';
    ctx.fillText(`Total Items: ${totals.totalItems}`, padX + 22, y + 34);
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(`Weight: ${totals.kgDisplay}   •   Liquids: ${totals.lDisplay}`, padX + 230, y + 34);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#A7F3D0';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText('Namma Maligai Grocery Planner', width - padX - 20, y + 34);
    ctx.textAlign = 'left';

    return canvas;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function truncateText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let s = text;
    while (s.length > 3 && ctx.measureText(s + '…').width > maxWidth) {
      s = s.slice(0, -1);
    }
    return s + '…';
  }

  // --- Export Actions ---
  function openExportPreviewModal() {
    if (state.list.length === 0) {
      showToast('Add at least one item before exporting.', 'error');
      return;
    }
    const canvas = renderListToCanvas();
    const dataUrl = canvas.toDataURL('image/png');
    state.lastExportDataUrl = dataUrl;

    const previewImg = document.getElementById('exportPreviewImg');
    if (previewImg) previewImg.src = dataUrl;

    const modal = document.getElementById('exportPreviewModal');
    if (modal) modal.classList.remove('hidden');
  }

  function downloadAsImage() {
    if (state.list.length === 0) {
      showToast('Add at least one item before exporting.', 'error');
      return;
    }
    const canvas = renderListToCanvas();
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `grocery-list-${getFileDateStamp()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Grocery list image (PNG) downloaded!');
  }

  function downloadAsPDF() {
    if (state.list.length === 0) {
      showToast('Add at least one item before exporting.', 'error');
      return;
    }

    const canvas = renderListToCanvas();
    if (window.jspdf && window.jspdf.jsPDF) {
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const usableW = pageW - margin * 2;
      const usableH = pageH - margin * 2;

      const pxPerMm = canvas.width / usableW;
      const pageSlicePx = Math.floor(usableH * pxPerMm);

      let offsetY = 0;
      let pageNum = 0;
      while (offsetY < canvas.height) {
        const sliceH = Math.min(pageSlicePx, canvas.height - offsetY);
        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = canvas.width;
        pageCanvas.height = sliceH;
        const pCtx = pageCanvas.getContext('2d');
        pCtx.fillStyle = '#FAFAF7';
        pCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        pCtx.drawImage(canvas, 0, offsetY, canvas.width, sliceH, 0, 0, canvas.width, sliceH);

        const imgData = pageCanvas.toDataURL('image/png');
        const renderH = sliceH / pxPerMm;
        if (pageNum > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', margin, margin, usableW, renderH);

        offsetY += sliceH;
        pageNum++;
      }

      pdf.save(`grocery-list-${getFileDateStamp()}.pdf`);
      showToast('Grocery list PDF downloaded!');
    } else {
      // Offline print-to-PDF fallback
      const printArea = document.getElementById('printArea');
      if (printArea) {
        printArea.innerHTML = `<img src="${canvas.toDataURL('image/png')}" style="width:100%;height:auto;" />`;
        window.print();
      }
      showToast('Opened print dialog to save as PDF.', 'info');
    }
  }

  function shareToWhatsApp() {
    if (state.list.length === 0) {
      showToast('Add at least one item before sharing.', 'error');
      return;
    }
    const text = buildShareText();
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showToast('Opening WhatsApp with your formatted grocery list!');
  }

  async function shareToAnyApp() {
    if (state.list.length === 0) {
      showToast('Add at least one item before sharing.', 'error');
      return;
    }
    const text = buildShareText();

    if (navigator.share) {
      try {
        const canvas = renderListToCanvas();
        const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
        if (blob && navigator.canShare) {
          const file = new File([blob], `grocery-list-${getFileDateStamp()}.png`, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'Household Grocery List',
              text: 'Here is our household grocery list.',
              files: [file]
            });
            showToast('Shared grocery list image!');
            return;
          }
        }
        await navigator.share({ title: 'Household Grocery List', text });
        showToast('Shared grocery list!');
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    // Fallback: Copy formatted text to clipboard
    copyListText();
  }

  function copyListText() {
    if (state.list.length === 0) {
      showToast('Add at least one item first.', 'error');
      return;
    }
    const text = buildShareText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast('Formatted list copied! Paste into WhatsApp or any app.'))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Formatted list copied to clipboard!');
    } catch (e) {
      showToast('Unable to copy automatically.', 'error');
    }
    document.body.removeChild(ta);
  }

  // --- Custom Item Modal ---
  let pendingCustomImageData = null;

  function openCustomModal(prefillName = '') {
    const modal = document.getElementById('customItemModal');
    const nameInput = document.getElementById('customNameEn');
    const form = document.getElementById('customItemForm');
    const preview = document.getElementById('customImgPreview');
    if (form) form.reset();
    pendingCustomImageData = null;
    if (preview) {
      preview.src = window.CATEGORY_IMAGES['dal-pulses'];
    }
    if (nameInput && prefillName) nameInput.value = prefillName;
    if (modal) modal.classList.remove('hidden');
    if (nameInput) nameInput.focus();
  }

  function closeCustomModal() {
    const modal = document.getElementById('customItemModal');
    if (modal) modal.classList.add('hidden');
  }

  function closeExportModal() {
    const modal = document.getElementById('exportPreviewModal');
    if (modal) modal.classList.add('hidden');
  }

  // --- Event Listeners ---
  function bindEvents() {
    // Search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', e => {
        state.searchQuery = e.target.value;
        renderCatalog();
        refreshIcons();
      });
    }

    // Language toggle
    document.querySelectorAll('[data-lang-btn]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.langMode = btn.getAttribute('data-lang-btn');
        saveState();
        renderAll();
      });
    });

    // Category filter delegation
    const catPills = document.getElementById('categoryPills');
    if (catPills) {
      catPills.addEventListener('click', e => {
        const btn = e.target.closest('[data-cat-id]');
        if (!btn) return;
        state.activeCategory = btn.getAttribute('data-cat-id');
        renderCategoryPills();
        renderCatalog();
        refreshIcons();
      });
    }

    // Catalog grid delegation
    const catalogGrid = document.getElementById('catalogGrid');
    if (catalogGrid) {
      catalogGrid.addEventListener('click', e => {
        const emptyAdd = e.target.closest('#emptyAddCustomBtn');
        if (emptyAdd) {
          openCustomModal(state.searchQuery);
          return;
        }

        const presetBtn = e.target.closest('[data-preset-item]');
        if (presetBtn) {
          const id = presetBtn.getAttribute('data-preset-item');
          const qty = parseFloat(presetBtn.getAttribute('data-preset-qty'));
          const unit = presetBtn.getAttribute('data-preset-unit');
          state.cardDrafts[id] = { qty, unit };
          renderCatalog();
          refreshIcons();
          return;
        }

        const decBtn = e.target.closest('[data-card-dec]');
        if (decBtn) {
          const id = decBtn.getAttribute('data-card-dec');
          const d = state.cardDrafts[id] || { qty: 1, unit: 'kg' };
          d.qty = stepValue(d.qty, d.unit, -1);
          state.cardDrafts[id] = d;
          renderCatalog();
          refreshIcons();
          return;
        }

        const incBtn = e.target.closest('[data-card-inc]');
        if (incBtn) {
          const id = incBtn.getAttribute('data-card-inc');
          const d = state.cardDrafts[id] || { qty: 1, unit: 'kg' };
          d.qty = stepValue(d.qty, d.unit, 1);
          state.cardDrafts[id] = d;
          renderCatalog();
          refreshIcons();
          return;
        }

        const addBtn = e.target.closest('[data-add-item]');
        if (addBtn) {
          addOrUpdateFromCatalog(addBtn.getAttribute('data-add-item'));
        }
      });

      catalogGrid.addEventListener('change', e => {
        const unitSel = e.target.closest('[data-card-unit]');
        if (unitSel) {
          const id = unitSel.getAttribute('data-card-unit');
          const d = state.cardDrafts[id] || { qty: 1, unit: 'kg' };
          d.unit = unitSel.value;
          if ((d.unit === 'g' || d.unit === 'ml') && d.qty < 10) d.qty = 250;
          else if ((d.unit === 'kg' || d.unit === 'L') && d.qty >= 50) d.qty = 1;
          state.cardDrafts[id] = d;
          renderCatalog();
          refreshIcons();
          return;
        }

        const qtyInp = e.target.closest('[data-card-qty]');
        if (qtyInp) {
          const id = qtyInp.getAttribute('data-card-qty');
          const d = state.cardDrafts[id] || { qty: 1, unit: 'kg' };
          d.qty = Math.max(0.1, parseFloat(qtyInp.value) || 1);
          state.cardDrafts[id] = d;
        }
      });
    }

    // List items delegation
    const listItems = document.getElementById('groceryListItems');
    if (listItems) {
      listItems.addEventListener('click', e => {
        const loadSample = e.target.closest('#loadSampleEmptyBtn');
        if (loadSample) {
          state.list = buildDefaultListFromCatalog();
          saveState();
          renderAll();
          showToast('Loaded 33 household grocery items!');
          return;
        }

        const toggleBtn = e.target.closest('[data-list-toggle]');
        if (toggleBtn) {
          const id = toggleBtn.getAttribute('data-list-toggle');
          const item = state.list.find(li => li.id === id);
          if (item) {
            item.checked = !item.checked;
            saveState();
            renderListPanel();
            refreshIcons();
          }
          return;
        }

        const removeBtn = e.target.closest('[data-list-remove]');
        if (removeBtn) {
          const id = removeBtn.getAttribute('data-list-remove');
          state.list = state.list.filter(li => li.id !== id);
          saveState();
          renderAll();
          showToast('Item removed from list', 'info');
          return;
        }

        const decBtn = e.target.closest('[data-list-dec]');
        if (decBtn) {
          const id = decBtn.getAttribute('data-list-dec');
          const item = state.list.find(li => li.id === id);
          if (item) {
            item.qty = stepValue(item.qty, item.unit, -1);
            saveState();
            renderAll();
          }
          return;
        }

        const incBtn = e.target.closest('[data-list-inc]');
        if (incBtn) {
          const id = incBtn.getAttribute('data-list-inc');
          const item = state.list.find(li => li.id === id);
          if (item) {
            item.qty = stepValue(item.qty, item.unit, 1);
            saveState();
            renderAll();
          }
        }
      });

      listItems.addEventListener('change', e => {
        const qtyInp = e.target.closest('[data-list-qty]');
        if (qtyInp) {
          const id = qtyInp.getAttribute('data-list-qty');
          const item = state.list.find(li => li.id === id);
          if (item) {
            item.qty = Math.max(0.1, parseFloat(qtyInp.value) || 1);
            saveState();
            renderAll();
          }
          return;
        }

        const unitSel = e.target.closest('[data-list-unit]');
        if (unitSel) {
          const id = unitSel.getAttribute('data-list-unit');
          const item = state.list.find(li => li.id === id);
          if (item) {
            item.unit = unitSel.value;
            saveState();
            renderAll();
          }
        }
      });
    }

    // Customer details editor
    const custToggle = document.getElementById('customerDetailsToggle');
    if (custToggle) {
      custToggle.addEventListener('click', () => {
        state.showCustomerEditor = !state.showCustomerEditor;
        renderListPanel();
        refreshIcons();
      });
    }

    const bindCustField = (elId, key, isCheckbox = false) => {
      const el = document.getElementById(elId);
      if (!el) return;
      el.addEventListener(isCheckbox ? 'change' : 'input', () => {
        state.customer[key] = isCheckbox ? el.checked : el.value;
        saveState();
      });
    };
    bindCustField('custNameInput', 'name');
    bindCustField('custIdInput', 'customerId');
    bindCustField('custPhoneInput', 'phone');
    bindCustField('custIncludeCheck', 'includeInExport', true);

    // Header / Sidebar utility buttons
    const openCustomBtn = document.getElementById('openCustomItemBtn');
    if (openCustomBtn) openCustomBtn.addEventListener('click', () => openCustomModal(''));

    const closeCustomBtn = document.getElementById('closeCustomModalBtn');
    if (closeCustomBtn) closeCustomBtn.addEventListener('click', closeCustomModal);

    const cancelCustomBtn = document.getElementById('cancelCustomModalBtn');
    if (cancelCustomBtn) cancelCustomBtn.addEventListener('click', closeCustomModal);

    const closeExportBtn = document.getElementById('closeExportModalBtn');
    if (closeExportBtn) closeExportBtn.addEventListener('click', closeExportModal);

    // Custom item category image preview update
    const customCatSel = document.getElementById('customCategory');
    if (customCatSel) {
      customCatSel.addEventListener('change', () => {
        if (!pendingCustomImageData) {
          const preview = document.getElementById('customImgPreview');
          if (preview) preview.src = window.CATEGORY_IMAGES[customCatSel.value] || window.CATEGORY_IMAGES['dal-pulses'];
        }
      });
    }

    // Custom photo upload
    const customPhotoInp = document.getElementById('customPhotoInput');
    if (customPhotoInp) {
      customPhotoInp.addEventListener('change', e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          pendingCustomImageData = reader.result;
          const preview = document.getElementById('customImgPreview');
          if (preview) preview.src = pendingCustomImageData;
        };
        reader.readAsDataURL(file);
      });
    }

    // Custom item submit
    const customForm = document.getElementById('customItemForm');
    if (customForm) {
      customForm.addEventListener('submit', e => {
        e.preventDefault();
        const nameEn = document.getElementById('customNameEn').value.trim();
        const nameTa = document.getElementById('customNameTa').value.trim();
        const category = document.getElementById('customCategory').value;
        const qty = Math.max(0.1, parseFloat(document.getElementById('customQty').value) || 1);
        const unit = document.getElementById('customUnit').value;
        const note = document.getElementById('customNote').value.trim();

        if (!nameEn) {
          showToast('Please enter an item name.', 'error');
          return;
        }

        const newId = 'custom_' + Date.now();
        const imgSrc = pendingCustomImageData || window.CATEGORY_IMAGES[category] || window.CATEGORY_IMAGES['dal-pulses'];
        const newCatalogItem = {
          id: newId,
          nameEn,
          nameTa,
          category,
          image: imgSrc,
          defaultQty: qty,
          defaultUnit: unit,
          note,
          inDefaultList: false
        };

        state.catalog.unshift(newCatalogItem);
        state.cardDrafts[newId] = { qty, unit };
        state.list.push({
          id: 'li_' + newId,
          catalogId: newId,
          nameEn,
          nameTa,
          category,
          image: imgSrc,
          qty,
          unit,
          note,
          checked: false
        });

        saveState();
        closeCustomModal();
        renderAll();
        showToast(`Added "${nameEn}" (${formatQty(qty, unit)}) to your list!`);
      });
    }

    // Load default / Clear list actions
    const resetSampleBtn = document.getElementById('resetSampleListBtn');
    if (resetSampleBtn) {
      resetSampleBtn.addEventListener('click', () => {
        state.list = buildDefaultListFromCatalog();
        saveState();
        renderAll();
        showToast('Restored all 33 household grocery items!');
      });
    }

    const clearAllBtn = document.getElementById('clearListBtn');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => {
        if (state.list.length === 0) return;
        state.list = [];
        saveState();
        renderAll();
        showToast('Grocery list cleared', 'info');
      });
    }

    // Export & Share buttons
    const bindClick = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };
    bindClick('btnExportPdf', downloadAsPDF);
    bindClick('btnExportImg', openExportPreviewModal);
    bindClick('btnShareWa', shareToWhatsApp);
    bindClick('btnShareApps', shareToAnyApp);
    bindClick('btnCopyList', copyListText);

    // Modal action buttons
    bindClick('modalDownloadPngBtn', downloadAsImage);
    bindClick('modalDownloadPdfBtn', downloadAsPDF);
    bindClick('modalShareWaBtn', shareToWhatsApp);
    bindClick('modalShareNativeBtn', shareToAnyApp);

    // Mobile tab switchers
    bindClick('mobileTabCatalog', () => {
      state.mobileTab = 'catalog';
      renderMobileBadges();
      refreshIcons();
    });
    bindClick('mobileTabList', () => {
      state.mobileTab = 'list';
      renderMobileBadges();
      refreshIcons();
    });
  }

  // Boot
  window.addEventListener('DOMContentLoaded', () => {
    loadState();
    bindEvents();
    renderAll();
  });
})();
