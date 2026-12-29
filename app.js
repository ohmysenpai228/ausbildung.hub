(function () {
  const STORAGE_SAVED = 'ausbildunghub_saved_v1';
  const STORAGE_APPLIED = 'ausbildunghub_applied_v1';
  const STORAGE_THEME = 'ausbildunghub_theme_v1';
  const STORAGE_LAST_SEARCH = 'ausbildunghub_last_search_v1';
  const API_BASE = String(window.API_BASE || '').replace(/\/+$/, '');
  const apiUrl = path => `${API_BASE}${path}`;
  let arbeitnowBrowserCache = null;

  const I = window.AusbildungI18n;
  const t = (key, vars) => (I ? I.t(key, vars) : key);

  const state = {
    mode: 'checking',
    activeTab: 'search',
    selectedProfessions: [],
    was: '',
    wo: '',
    woPlz: '',
    radius: '0',
    page: 1,
    pageSize: 20,
    totalUpstream: 0,
    vacancies: [],
    activeSource: 'all',
    onlyEmail: false,
    onlySalary: false,
    showDuales: true,
    hideOutdated: false,
    germanFilter: 'any',
    englishFilter: 'any',
    schoolFilter: 'any',
    sortBy: 'email_first',
    showingSavedOnly: false,
    savedMap: loadStorage(STORAGE_SAVED),
    appliedMap: loadStorage(STORAGE_APPLIED),
    currentEmailVacancy: null,
    isLoading: false,
    enrichingCount: 0,
    searchToken: 0
  };

  let wasAutocomplete = null;
  let woAutocomplete = null;
  let leafletPromise = null;
  let mapInstance = null;
  let mapLayerGroup = null;

  const el = {
    brandHomeBtn: document.getElementById('brandHomeBtn'),
    brandSub: document.getElementById('brandSub'),
    modePill: document.getElementById('modePill'),
    modeText: document.getElementById('modeText'),
    langSwitch: document.getElementById('langSwitch'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeColorMeta: document.getElementById('themeColorMeta'),
    savedViewBtn: document.getElementById('savedViewBtn'),
    savedBtnLabel: document.getElementById('savedBtnLabel'),
    savedCountBadge: document.getElementById('savedCountBadge'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    mainTabs: document.getElementById('mainTabs'),
    tabSearchBtn: document.getElementById('tabSearchBtn'),
    tabStatsBtn: document.getElementById('tabStatsBtn'),
    tabAnschreibenBtn: document.getElementById('tabAnschreibenBtn'),
    tabTestsBtn: document.getElementById('tabTestsBtn'),
    tabSettingsBtn: document.getElementById('tabSettingsBtn'),
    viewSearch: document.getElementById('viewSearch'),
    viewStats: document.getElementById('viewStats'),
    viewAnschreiben: document.getElementById('viewAnschreiben'),
    viewTests: document.getElementById('viewTests'),
    viewSettings: document.getElementById('viewSettings'),
    statsContainer: document.getElementById('statsContainer'),
    anschreibenContainer: document.getElementById('anschreibenContainer'),
    testsContainer: document.getElementById('testsContainer'),
    settingsContainer: document.getElementById('settingsContainer'),
    heroTitle: document.getElementById('heroTitle'),
    heroLead: document.getElementById('heroLead'),
    heroMascotStage: document.getElementById('heroMascotStage'),
    searchForm: document.getElementById('searchForm'),
    wasInput: document.getElementById('wasInput'),
    wasClearBtn: document.getElementById('wasClearBtn'),
    wasDropdown: document.getElementById('wasDropdown'),
    woInput: document.getElementById('woInput'),
    woClearBtn: document.getElementById('woClearBtn'),
    woDropdown: document.getElementById('woDropdown'),
    radiusSelect: document.getElementById('radiusSelect'),
    searchBtn: document.getElementById('searchBtn'),
    selectedProfsBar: document.getElementById('selectedProfsBar'),
    professionChips: document.getElementById('professionChips'),
    portalsTitle: document.getElementById('portalsTitle'),
    portalsHint: document.getElementById('portalsHint'),
    portalsGrid: document.getElementById('portalsGrid'),
    demoBanner: document.getElementById('demoBanner'),
    retryLiveBtn: document.getElementById('retryLiveBtn'),
    resultsCount: document.getElementById('resultsCount'),
    enrichStatus: document.getElementById('enrichStatus'),
    openMapBtn: document.getElementById('openMapBtn'),
    perPageLabel: document.getElementById('perPageLabel'),
    pageSizeSelect: document.getElementById('pageSizeSelect'),
    onlyEmailToggle: document.getElementById('onlyEmailToggle'),
    onlyEmailLabel: document.getElementById('onlyEmailLabel'),
    onlyEmailWrap: document.getElementById('onlyEmailWrap'),
    onlySalaryToggle: document.getElementById('onlySalaryToggle'),
    onlySalaryLabel: document.getElementById('onlySalaryLabel'),
    onlySalaryWrap: document.getElementById('onlySalaryWrap'),
    showDualesToggle: document.getElementById('showDualesToggle'),
    showDualesLabel: document.getElementById('showDualesLabel'),
    showDualesWrap: document.getElementById('showDualesWrap'),
    hideOutdatedToggle: document.getElementById('hideOutdatedToggle'),
    hideOutdatedLabel: document.getElementById('hideOutdatedLabel'),
    hideOutdatedWrap: document.getElementById('hideOutdatedWrap'),
    germanFilterSelect: document.getElementById('germanFilterSelect'),
    englishFilterSelect: document.getElementById('englishFilterSelect'),
    schoolFilterSelect: document.getElementById('schoolFilterSelect'),
    sortSelect: document.getElementById('sortSelect'),
    sourceFilterBar: document.getElementById('sourceFilterBar'),
    cardsGrid: document.getElementById('cardsGrid'),
    emptyState: document.getElementById('emptyState'),
    emptyTitle: document.getElementById('emptyTitle'),
    emptyDesc: document.getElementById('emptyDesc'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    paginationBar: document.getElementById('paginationBar'),
    prevPageBtn: document.getElementById('prevPageBtn'),
    nextPageBtn: document.getElementById('nextPageBtn'),
    pageIndicator: document.getElementById('pageIndicator'),
    footerAuthorText: document.getElementById('footerAuthorText'),
    footerDataText: document.getElementById('footerDataText'),
    footerDisclaimer: document.getElementById('footerDisclaimer'),
    detailModal: document.getElementById('detailModal'),
    detailModalTitle: document.getElementById('detailModalTitle'),
    detailModalSub: document.getElementById('detailModalSub'),
    detailModalBody: document.getElementById('detailModalBody'),
    closeDetailModal: document.getElementById('closeDetailModal'),
    emailModal: document.getElementById('emailModal'),
    emailModalTitle: document.getElementById('emailModalTitle'),
    emailModalSub: document.getElementById('emailModalSub'),
    emailModalRecipientCard: document.getElementById('emailModalRecipientCard'),
    emailSubjectLabel: document.getElementById('emailSubjectLabel'),
    emailBodyLabel: document.getElementById('emailBodyLabel'),
    emailSubjectInput: document.getElementById('emailSubjectInput'),
    emailBodyTextarea: document.getElementById('emailBodyTextarea'),
    copyEmailFullBtn: document.getElementById('copyEmailFullBtn'),
    openMailtoBtn: document.getElementById('openMailtoBtn'),
    markAppliedFromModalBtn: document.getElementById('markAppliedFromModalBtn'),
    closeEmailModal: document.getElementById('closeEmailModal'),
    mapModal: document.getElementById('mapModal'),
    mapModalTitle: document.getElementById('mapModalTitle'),
    mapModalSub: document.getElementById('mapModalSub'),
    mapLegendEmail: document.getElementById('mapLegendEmail'),
    mapLegendSite: document.getElementById('mapLegendSite'),
    mapLegendOutdated: document.getElementById('mapLegendOutdated'),
    vacanciesMap: document.getElementById('vacanciesMap'),
    closeMapModal: document.getElementById('closeMapModal'),
    toast: document.getElementById('toast')
  };

  function loadStorage(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function saveStorage(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (e) {}
  }

  function restoreLastSearch() {
    if (window.AusbildungSettings && !window.AusbildungSettings.get().rememberSearch) return false;
    try {
      const raw = localStorage.getItem(STORAGE_LAST_SEARCH);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return false;
      const profs = Array.isArray(saved.professions) ? saved.professions.filter(Boolean).slice(0, 5) : [];
      const wo = typeof saved.wo === 'string' ? saved.wo.trim() : '';
      const woPlz = typeof saved.woPlz === 'string' ? saved.woPlz.trim() : '';
      const radius = typeof saved.radius === 'string' ? saved.radius : (wo ? '25' : '0');
      const wasText = typeof saved.wasText === 'string' ? saved.wasText.trim() : '';
      if (profs.length === 0 && !wo && !wasText) return false;

      state.selectedProfessions = profs;
      state.was = wasText;
      state.wo = wo;
      state.woPlz = woPlz;
      state.radius = wo ? (radius === '0' ? '25' : radius) : '0';

      el.wasInput.value = wasText;
      el.woInput.value = wo;
      el.radiusSelect.value = state.radius;
      return true;
    } catch (e) {
      return false;
    }
  }

  function persistLastSearch() {
    if (window.AusbildungSettings && !window.AusbildungSettings.get().rememberSearch) {
      try { localStorage.removeItem(STORAGE_LAST_SEARCH); } catch (e) {}
      return;
    }
    try {
      const payload = {
        professions: state.selectedProfessions.slice(0, 5),
        wasText: (el.wasInput.value || '').trim(),
        wo: (el.woInput.value || '').trim(),
        woPlz: state.woPlz || '',
        radius: el.radiusSelect.value
      };
      if (payload.professions.length === 0 && !payload.wasText && !payload.wo) {
        localStorage.removeItem(STORAGE_LAST_SEARCH);
      } else {
        localStorage.setItem(STORAGE_LAST_SEARCH, JSON.stringify(payload));
      }
    } catch (e) {}
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2600);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(num) {
    if (!num || isNaN(num)) return null;
    return `${I ? I.formatNumber(num) : Math.round(Number(num))} €`;
  }

  function formatSalaryRange(v) {
    if (!v.salary1 && !v.salary2 && !v.salary3) return null;
    const vals = [v.salary1, v.salary2, v.salary3].filter(x => x && !isNaN(x));
    const perM = t('perMonth');
    if (vals.length === 1) return `${formatMoney(vals[0])}${perM}`;
    return `${formatMoney(vals[0])} – ${formatMoney(vals[vals.length - 1])}${perM}`;
  }

  function formatPublishedBadge(iso) {
    if (!iso) return null;
    const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return { text: String(iso), isFresh: false, rawDate: String(iso) };
    const dateStr = `${m[3]}.${m[2]}.${m[1]}`;
    const pubUtc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((todayUtc - pubUtc) / 86400000);

    if (diffDays <= 0) return { text: `${t('today')} (${dateStr})`, isFresh: true, rawDate: dateStr };
    if (diffDays === 1) return { text: `${t('yesterday')} (${dateStr})`, isFresh: true, rawDate: dateStr };
    if (diffDays <= 7) return { text: `${dateStr} (${t('daysAgo', { n: diffDays })})`, isFresh: diffDays <= 3, rawDate: dateStr };
    return { text: dateStr, isFresh: false, rawDate: dateStr };
  }

  function copyToClipboard(text, message, evt) {
    if (!text) return;
    if (window.AusbildungFX && evt) window.AusbildungFX.launchCopyPop(evt);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(message || t('toastCopied'))).catch(() => fallbackCopy(text, message));
    } else {
      fallbackCopy(text, message);
    }
  }

  function fallbackCopy(text, message) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    showToast(message || t('toastCopied'));
  }

  function getActiveProfessionsList() {
    const list = state.selectedProfessions.slice();
    const typed = (el.wasInput.value || '').trim();
    if (typed) {
      typed.split(',').map(s => s.trim()).filter(Boolean).forEach(p => {
        if (!list.some(x => x.toLowerCase() === p.toLowerCase())) {
          list.push(p);
        }
      });
    }
    return list.slice(0, 5);
  }

  function addProfessionTag(query) {
    const q = String(query || '').trim();
    if (!q) return;
    if (state.selectedProfessions.some(x => x.toLowerCase() === q.toLowerCase())) return;
    if (state.selectedProfessions.length >= 5) {
      showToast(t('multiProfHint'));
      return;
    }
    state.selectedProfessions.push(q);
    el.wasInput.value = '';
    if (wasAutocomplete) wasAutocomplete.updateClearBtn();
    renderSelectedProfessions();
    updateActiveProfessionChip();
    persistLastSearch();
    state.showingSavedOnly = false;
    state.page = 1;
    renderPortalsHub();
    runSearch();
  }

  function toggleProfessionTag(query) {
    const q = String(query || '').trim();
    const idx = state.selectedProfessions.findIndex(x => x.toLowerCase() === q.toLowerCase());
    if (idx >= 0) {
      state.selectedProfessions.splice(idx, 1);
      renderSelectedProfessions();
      updateActiveProfessionChip();
      persistLastSearch();
      state.page = 1;
      renderPortalsHub();
      runSearch();
    } else {
      addProfessionTag(q);
    }
  }

  function clearAllSearch() {
    state.selectedProfessions = [];
    state.was = '';
    state.wo = '';
    state.woPlz = '';
    state.radius = '0';
    el.wasInput.value = '';
    el.woInput.value = '';
    el.radiusSelect.value = '0';
    if (wasAutocomplete) wasAutocomplete.updateClearBtn();
    if (woAutocomplete) woAutocomplete.updateClearBtn();
    persistLastSearch();
    renderSelectedProfessions();
    updateActiveProfessionChip();
    renderPortalsHub();
    if (window.AusbildungStats) window.AusbildungStats.invalidate();
    state.page = 1;
    runSearch();
  }

  function renderSelectedProfessions() {
    const hasSearch = state.selectedProfessions.length > 0 || (el.woInput.value || '').trim().length > 0 || (el.wasInput.value || '').trim().length > 0;
    if (state.selectedProfessions.length === 0 && !hasSearch) {
      el.selectedProfsBar.style.display = 'none';
      el.selectedProfsBar.innerHTML = '';
      return;
    }
    el.selectedProfsBar.style.display = 'flex';
    const tagsHtml = state.selectedProfessions.map((p, idx) => `
      <span class="prof-tag">
        <span>${escapeHtml(p)}</span>
        <button type="button" data-rm-prof="${idx}" aria-label="Remove">✕</button>
      </span>
    `).join('');
    const clearHtml = hasSearch
      ? `<button type="button" class="btn btn-xs btn-ghost" id="clearLastSearchBtn">${escapeHtml(t('clearSearchBtn'))}</button>`
      : '';
    el.selectedProfsBar.innerHTML = tagsHtml + clearHtml;

    el.selectedProfsBar.querySelectorAll('[data-rm-prof]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.rmProf);
        state.selectedProfessions.splice(idx, 1);
        renderSelectedProfessions();
        updateActiveProfessionChip();
        persistLastSearch();
        state.page = 1;
        renderPortalsHub();
        runSearch();
      });
    });

    const clearBtn = document.getElementById('clearLastSearchBtn');
    if (clearBtn) clearBtn.addEventListener('click', clearAllSearch);
  }

  function getSearchWoParam() {
    if (state.woPlz && /^\d{5}$/.test(state.woPlz)) return state.woPlz;
    const raw = (el.woInput.value || '').trim();
    if (!raw) return '';
    const plzInRaw = raw.match(/\b(\d{5})\b/);
    if (plzInRaw) return plzInRaw[1];
    return raw.replace(/\s*\/\s*/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    el.mainTabs.querySelectorAll('.main-tab').forEach(btn => {
      const isAct = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    el.viewSearch.classList.toggle('active', tabName === 'search');
    el.viewStats.classList.toggle('active', tabName === 'stats');
    el.viewAnschreiben.classList.toggle('active', tabName === 'anschreiben');
    el.viewTests.classList.toggle('active', tabName === 'tests');
    el.viewSettings.classList.toggle('active', tabName === 'settings');

    if (tabName !== 'search' && window.AusbildungChibi) {
      window.AusbildungChibi.hide();
    }

    if (tabName === 'stats' && window.AusbildungStats) {
      window.AusbildungStats.loadAndRender(el.statsContainer, {
        wo: getSearchWoParam(),
        woLabel: (el.woInput.value || '').trim(),
        radius: el.radiusSelect.value,
        mode: state.mode,
        apiUrl,
        onQuickSearch: query => {
          switchTab('search');
          state.selectedProfessions = [query];
          el.wasInput.value = '';
          renderSelectedProfessions();
          updateActiveProfessionChip();
          persistLastSearch();
          state.page = 1;
          runSearch();
        }
      });
    } else if (tabName === 'anschreiben' && window.AusbildungAnschreiben) {
      window.AusbildungAnschreiben.render(el.anschreibenContainer, msg => showToast(msg));
    } else if (tabName === 'tests' && window.AusbildungTests) {
      window.AusbildungTests.render(el.testsContainer, profList => {
        switchTab('search');
        state.selectedProfessions = (profList || []).slice(0, 5);
        el.wasInput.value = '';
        renderSelectedProfessions();
        updateActiveProfessionChip();
        persistLastSearch();
        state.page = 1;
        runSearch();
      });
    } else if (tabName === 'settings' && window.AusbildungSettings) {
      renderSettingsView();
    }
  }

  function renderSettingsView() {
    if (!window.AusbildungSettings || !el.settingsContainer) return;
    window.AusbildungSettings.renderTab(el.settingsContainer, {
      onToggleTheme: () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        applyTheme(isDark ? 'light' : 'dark');
      },
      onChangeLang: lang => {
        if (!I) return;
        I.setLang(lang);
        applyStaticTranslations();
        renderAll();
      },
      onClearSearch: () => {
        clearAllSearch();
        showToast(t('clearSearchBtn'));
      }
    });
  }

  function applyStaticTranslations() {
    document.title = t('pageTitle');
    el.brandSub.textContent = t('brandSub');
    el.savedBtnLabel.textContent = t('savedBtn');
    el.exportCsvBtn.textContent = t('exportCsvBtn');
    el.tabSearchBtn.textContent = t('tabSearch');
    el.tabStatsBtn.textContent = t('tabStats');
    el.tabAnschreibenBtn.textContent = t('tabAnschreiben');
    el.tabTestsBtn.textContent = t('tabTests');
    if (el.tabSettingsBtn) el.tabSettingsBtn.textContent = t('tabSettings');
    el.heroTitle.textContent = t('heroTitle');
    el.heroLead.innerHTML = t('heroLead');
    el.wasInput.placeholder = t('wasPlaceholder');
    el.woInput.placeholder = t('woPlaceholder');
    el.searchBtn.textContent = `🔍 ${t('searchBtn')}`;
    el.portalsTitle.textContent = t('portalsTitle');
    el.portalsHint.textContent = t('portalsHint');
    el.onlyEmailLabel.textContent = t('onlyEmail');
    el.onlySalaryLabel.textContent = t('onlySalary');
    el.showDualesLabel.textContent = t('showDuales');
    el.hideOutdatedLabel.textContent = t('hideOutdated');
    el.perPageLabel.textContent = t('perPageLabel');
    el.resetFiltersBtn.textContent = t('resetFilters');
    el.prevPageBtn.textContent = t('prevPage');
    el.nextPageBtn.textContent = t('nextPage');
    el.footerAuthorText.innerHTML = t('footerAuthor');
    el.footerDataText.textContent = t('footerData');
    if (el.footerDisclaimer) el.footerDisclaimer.textContent = t('footerDisclaimer');
    el.emailModalTitle.textContent = t('emailModalTitle');
    el.emailSubjectLabel.textContent = t('emailSubjectLabel');
    el.emailBodyLabel.textContent = t('emailBodyLabel');
    el.copyEmailFullBtn.textContent = t('btnCopyText');
    el.openMailtoBtn.textContent = t('btnOpenMail');
    el.markAppliedFromModalBtn.textContent = t('btnMarkApplied');
    el.mapModalTitle.textContent = t('mapModalTitle');
    el.mapLegendEmail.textContent = t('mapLegendEmail');
    el.mapLegendSite.textContent = t('mapLegendSite');
    if (el.mapLegendOutdated) el.mapLegendOutdated.textContent = t('mapLegendOutdated');

    const radOpts = el.radiusSelect.options;
    const radLabels = { '0': t('radiusAll'), '10': t('radius10'), '25': t('radius25'), '50': t('radius50'), '100': t('radius100') };
    for (let i = 0; i < radOpts.length; i++) {
      if (radLabels[radOpts[i].value]) radOpts[i].textContent = radLabels[radOpts[i].value];
    }

    const sortOpts = el.sortSelect.options;
    const sortLabels = { email_first: t('sortEmailFirst'), newest: t('sortNewest'), salary_desc: t('sortSalaryDesc') };
    for (let i = 0; i < sortOpts.length; i++) {
      if (sortLabels[sortOpts[i].value]) sortOpts[i].textContent = sortLabels[sortOpts[i].value];
    }

    const deLabels = { any: t('filterGermanAny'), b1: t('filterGermanB1'), b2: t('filterGermanB2'), c1: t('filterGermanC1'), none: t('filterGermanNone') };
    for (let i = 0; i < el.germanFilterSelect.options.length; i++) {
      const o = el.germanFilterSelect.options[i];
      if (deLabels[o.value]) o.textContent = deLabels[o.value];
    }

    const enLabels = { any: t('filterEnglishAny'), required: t('filterEnglishReq'), not_required: t('filterEnglishNo') };
    for (let i = 0; i < el.englishFilterSelect.options.length; i++) {
      const o = el.englishFilterSelect.options[i];
      if (enLabels[o.value]) o.textContent = enLabels[o.value];
    }

    const scLabels = {
      any: t('filterSchoolAny'),
      HAUPTSCHULABSCHLUSS: t('filterSchoolHaupt'),
      MITTLERE_REIFE_MITTLERER_BILDUNGSABSCHLUSS: t('filterSchoolMittel'),
      FACHHOCHSCHULREIFE: t('filterSchoolFhr'),
      ABITUR_ALLGEMEINE_HOCHSCHULREIFE: t('filterSchoolAbitur'),
      NONE: t('filterSchoolNone')
    };
    for (let i = 0; i < el.schoolFilterSelect.options.length; i++) {
      const o = el.schoolFilterSelect.options[i];
      if (scLabels[o.value]) o.textContent = scLabels[o.value];
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    el.themeToggleBtn.textContent = isDark ? t('themeLight') : t('themeDark');

    el.langSwitch.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === (I ? I.getLang() : 'ru'));
    });

    updateModeLabel();
    renderSelectedProfessions();
    renderProfessionChips();
    renderPortalsHub();

    if (state.activeTab === 'stats' && window.AusbildungStats) {
      window.AusbildungStats.loadAndRender(el.statsContainer, {
        wo: getSearchWoParam(),
        woLabel: (el.woInput.value || '').trim(),
        radius: el.radiusSelect.value,
        mode: state.mode,
        apiUrl,
        onQuickSearch: q => {
          switchTab('search');
          state.selectedProfessions = [q];
          el.wasInput.value = '';
          renderSelectedProfessions();
          updateActiveProfessionChip();
          persistLastSearch();
          state.page = 1;
          runSearch();
        }
      });
    }
    if (state.activeTab === 'anschreiben' && window.AusbildungAnschreiben) {
      window.AusbildungAnschreiben.render(el.anschreibenContainer, msg => showToast(msg));
    }
    if (state.activeTab === 'tests' && window.AusbildungTests) {
      window.AusbildungTests.render(el.testsContainer, profList => {
        switchTab('search');
        state.selectedProfessions = (profList || []).slice(0, 5);
        el.wasInput.value = '';
        renderSelectedProfessions();
        updateActiveProfessionChip();
        persistLastSearch();
        state.page = 1;
        runSearch();
      });
    }
    if (state.activeTab === 'settings') {
      renderSettingsView();
    }
  }

  function renderProfessionChips() {
    const chips = (I && I.dict().profChips) || window.POPULAR_PROFESSIONS;
    el.professionChips.innerHTML = `<span class="quick-label">${escapeHtml(t('popularLabel'))}</span>`;
    const frag = document.createDocumentFragment();
    chips.forEach(item => {
      const isSelected = state.selectedProfessions.some(p => p.toLowerCase() === item.query.toLowerCase());
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip' + (isSelected ? ' active' : '');
      btn.textContent = item.label;
      btn.dataset.query = item.query;
      btn.addEventListener('click', () => toggleProfessionTag(item.query));
      frag.appendChild(btn);
    });
    el.professionChips.appendChild(frag);
  }

  function updateActiveProfessionChip() {
    el.professionChips.querySelectorAll('.chip').forEach(btn => {
      const q = (btn.dataset.query || '').toLowerCase();
      const active = state.selectedProfessions.some(p => p.toLowerCase() === q);
      btn.classList.toggle('active', active);
    });
  }

  function initControls() {
    restoreLastSearch();
    applyStaticTranslations();
    initAutocompletes();
    updateSavedCounter();
  }

  function initAutocompletes() {
    const S = window.AusbildungSuggestions;
    if (!S) return;

    wasAutocomplete = S.createAutocomplete({
      input: el.wasInput,
      dropdown: el.wasDropdown,
      clearBtn: el.wasClearBtn,
      headerText: q => q.trim() ? t('acProfHeader') : `${t('acProfEmptyHeader')} · ${t('multiProfHint')}`,
      getItems: q => S.filterProfessions(q),
      renderItem: (item, q) => `
        <div class="ac-item-text">
          <span class="ac-main">${S.highlightMatch(item.title, q)}</span>
          <span class="ac-sub">${S.highlightMatch(item.ru, q)}</span>
        </div>
        <span class="ac-tag">${S.escapeHtml(item.cat)}</span>
      `,
      onSelect: item => {
        addProfessionTag(item.query);
      }
    });

    woAutocomplete = S.createAutocomplete({
      input: el.woInput,
      dropdown: el.woDropdown,
      clearBtn: el.woClearBtn,
      headerText: q => q.trim() ? t('acCityHeader') : t('acCityEmptyHeader'),
      getItems: q => S.filterCitiesLocal(q),
      fetchRemoteItems: async q => {
        if (/[а-яёіїєґ]/i.test(q)) return [];
        let res;
        if (state.mode === 'live') {
          res = await fetch(apiUrl(`/api/suggest-city?q=${encodeURIComponent(q)}`));
        } else {
          const isPlz = /^\d{2,5}$/.test(q);
          const firstTok = q.split(/[\s/\-(),]+/).filter(Boolean)[0] || q;
          const target = isPlz
            ? `https://openplzapi.org/de/Localities?postalCode=${encodeURIComponent('^' + q)}&page=1&pageSize=15`
            : `https://openplzapi.org/de/Localities?name=${encodeURIComponent('^' + firstTok)}&page=1&pageSize=40`;
          res = await fetch(target, { headers: { 'Accept': 'application/json' } });
        }
        if (!res.ok) return [];
        let list = await res.json();
        if (!Array.isArray(list)) return [];
        if (state.mode !== 'live') {
          const norm = s => String(s || '').toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
          const tokens = norm(q).split(/[\s/\-(),]+/).filter(Boolean);
          list = list.filter(entry => {
            const blob = norm(`${entry.name || ''} ${(entry.municipality && entry.municipality.name) || ''} ${(entry.district && entry.district.name) || ''} ${(entry.federalState && entry.federalState.name) || ''} ${entry.postalCode || ''}`);
            return tokens.every(tk => blob.includes(tk));
          }).slice(0, 15);
        }
        return list.map(entry => ({
          name: entry.name || '',
          ru: entry.district && entry.district.name ? entry.district.name : '',
          state: entry.federalState && entry.federalState.name ? entry.federalState.name : 'Deutschland',
          plz: entry.postalCode || ''
        })).filter(x => x.name);
      },
      renderItem: (item, q) => {
        const displayTitle = item.displayName || item.name;
        const subParts = [];
        if (item.ru) subParts.push(item.ru);
        if (item.state && item.state !== item.name) subParts.push(item.state);
        const subText = subParts.join(' · ');
        const tag = item.isAll ? 'DE' : (item.plz || item.state || '');
        return `
          <div class="ac-item-text">
            <span class="ac-main">${S.highlightMatch(displayTitle, q)}</span>
            ${subText ? `<span class="ac-sub">${S.highlightMatch(subText, q)}</span>` : ''}
          </div>
          ${tag ? `<span class="ac-tag">${S.escapeHtml(tag)}</span>` : ''}
        `;
      },
      onSelect: item => {
        if (item.isAll) {
          el.woInput.value = '';
          el.radiusSelect.value = '0';
          state.woPlz = '';
        } else {
          const cleanName = item.name.replace(/\s*\/\s*/g, ' / ');
          el.woInput.value = item.plz ? `${cleanName} (${item.plz})` : cleanName;
          state.woPlz = item.plz || '';
          if (el.radiusSelect.value === '0') el.radiusSelect.value = '25';
        }
        state.wo = el.woInput.value;
        state.radius = el.radiusSelect.value;
        state.showingSavedOnly = false;
        state.page = 1;
        if (window.AusbildungStats) window.AusbildungStats.invalidate();
        persistLastSearch();
        renderSelectedProfessions();
        renderPortalsHub();
        runSearch();
      }
    });
  }

  function renderPortalsHub() {
    const profs = getActiveProfessionsList();
    const was = profs.join(' ');
    const woClean = (el.woInput.value || '').trim().replace(/\s*\(\d{5}\)\s*$/, '').replace(/\s*\/\s*/g, ' ');
    const wo = state.woPlz ? `${state.woPlz} ${woClean}`.trim() : woClean;
    const inFeedLabel = t('portalInFeed');
    el.portalsGrid.innerHTML = window.AUSBILDUNG_PORTALS.map(p => {
      const href = p.buildUrl(was, wo);
      const logoSrc = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(p.domain)}&sz=32`;
      const modeBadge = p.mode === 'live'
        ? '<span class="portal-mode live">LIVE</span>'
        : p.mode === 'aggregated'
          ? `<span class="portal-mode">${escapeHtml(inFeedLabel)}</span>`
          : '';
      return `
        <a class="portal-pill" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(p.note)}">
          <img class="portal-logo" src="${escapeHtml(logoSrc)}" alt="" width="17" height="17" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-block'" />
          <span class="portal-dot" style="background:${p.badgeColor};display:none"></span>
          <span>${escapeHtml(p.name)}</span>
          ${modeBadge}
        </a>
      `;
    }).join('');
  }

  async function detectBackendMode() {
    if (window.location.protocol === 'file:' && !API_BASE) {
      setMode('demo');
      return;
    }
    try {
      const res = await fetch(apiUrl('/api/health'), { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok) {
          setMode('live');
          return;
        }
      }
    } catch (e) {}
    setMode(window.location.protocol === 'file:' ? 'demo' : 'static_web');
  }

  function updateModeLabel() {
    if (state.mode === 'live') {
      el.modePill.className = 'status-pill live';
      el.modeText.textContent = t('statusLive');
      el.demoBanner.style.display = 'none';
    } else if (state.mode === 'static_web') {
      el.modePill.className = 'status-pill live';
      el.modeText.textContent = t('statusOnline');
      el.demoBanner.style.display = 'none';
    } else if (state.mode === 'demo') {
      el.modePill.className = 'status-pill demo';
      el.modeText.textContent = t('statusDemo');
      el.demoBanner.style.display = 'flex';
    } else {
      el.modeText.textContent = t('statusConnecting');
    }
  }

  function setMode(mode) {
    state.mode = mode;
    updateModeLabel();
  }

  function resolveCoords(lat, lng, city) {
    if (typeof lat === 'number' && typeof lng === 'number' && !isNaN(lat) && !isNaN(lng)) {
      return { lat, lng };
    }
    const fallback = window.AusbildungSuggestions && window.AusbildungSuggestions.lookupCityCoords(city);
    if (fallback) return { lat: fallback[0], lng: fallback[1] };
    return { lat: null, lng: null };
  }

  function getLogoUrl(v) {
    const c = v.contact || {};
    const ci = c.companyInfo || {};
    let domain = '';
    if (ci.website) {
      try { domain = new URL(ci.website).hostname.replace(/^www\./, ''); } catch (e) {}
    }
    if (!domain) return null;
    if (state.mode === 'live') {
      const qs = new URLSearchParams({ domain });
      if (v.employerHash) qs.set('hash', v.employerHash);
      return apiUrl(`/api/logo?${qs.toString()}`);
    }
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
  }

  function normalizeBaJob(raw) {
    const firstLoc = raw.stellenlokationen && raw.stellenlokationen[0];
    const loc = (firstLoc && firstLoc.adresse) || {};
    const source = window.AusbildungExtractor.detectSourcePortal(raw.externeURL, raw.allianzpartnerName);
    const refnr = raw.referenznummer || raw.refnr || '';
    const defaultUrl = refnr ? `https://www.arbeitsagentur.de/jobsuche/jobdetail/${encodeURIComponent(refnr)}` : 'https://www.arbeitsagentur.de/jobsuche/';
    const company = raw.firma || '—';
    const city = loc.ort || '';
    const plz = loc.plz || '';
    const coords = resolveCoords(firstLoc && firstLoc.breite, firstLoc && firstLoc.laenge, city);

    return {
      id: 'ba_' + refnr,
      origin: 'ba',
      refnr,
      employerHash: raw.arbeitgeberKundennummerHash || '',
      isDualesStudium: window.AusbildungExtractor.detectDualesStudium(raw, raw.stellenangebotsTitel),
      title: raw.stellenangebotsTitel || raw.hauptberuf || 'Ausbildung',
      profession: raw.hauptberuf || '',
      company,
      city,
      plz,
      region: loc.region ? formatRegion(loc.region) : '',
      street: loc.strasse || null,
      lat: coords.lat,
      lng: coords.lng,
      startDate: raw.eintrittszeitraum ? raw.eintrittszeitraum.von : null,
      publishedDate: raw.datumErsteVeroeffentlichung || (raw.veroeffentlichungszeitraum && raw.veroeffentlichungszeitraum.von) || '',
      updatedDate: raw.aenderungsdatum ? String(raw.aenderungsdatum).slice(0, 10) : '',
      salary1: raw.ausbildungsverguetungJahr1 || null,
      salary2: raw.ausbildungsverguetungJahr2 || null,
      salary3: raw.ausbildungsverguetungJahr3 || null,
      source,
      url: raw.externeURL || defaultUrl,
      externeUrl: raw.externeURL || null,
      baUrl: defaultUrl,
      detailsLoaded: false,
      detailsLoading: false,
      extractingExternal: false,
      contact: {
        emails: [],
        primaryEmail: null,
        recipient: null,
        phone: null,
        deadline: null,
        germanLevel: null,
        germanCode: null,
        englishRequired: false,
        englishLabel: null,
        degreeCode: null,
        benefitTokens: [],
        companyInfo: window.AusbildungExtractor.extractCompanyInfo('', raw, { company }, []),
        descSnippet: '',
        fullDescription: ''
      }
    };
  }

  function formatRegion(reg) {
    return String(reg || '')
      .toLowerCase()
      .replace(/_/g, '-')
      .replace(/\b\w/g, ch => ch.toUpperCase());
  }

  function normalizeArbeitnowJob(raw) {
    const plainDesc = String(raw.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const extracted = window.AusbildungExtractor.extractFromDetails({
      stellenangebotsBeschreibung: plainDesc,
      firma: raw.company_name
    }, {
      title: raw.title,
      company: raw.company_name,
      city: raw.location
    });
    const coords = resolveCoords(null, null, raw.location);

    return {
      id: 'an_' + (raw.slug || Math.random().toString(36).slice(2)),
      origin: 'arbeitnow',
      refnr: raw.slug || '',
      employerHash: '',
      isDualesStudium: window.AusbildungExtractor.detectDualesStudium(null, raw.title),
      title: raw.title || 'Ausbildung',
      profession: (raw.tags && raw.tags.join(', ')) || 'Ausbildung',
      company: raw.company_name || '—',
      city: raw.location || 'Deutschland',
      plz: '',
      region: '',
      street: null,
      lat: coords.lat,
      lng: coords.lng,
      startDate: null,
      publishedDate: raw.created_at ? new Date(raw.created_at * 1000).toISOString().slice(0, 10) : '',
      updatedDate: '',
      salary1: null,
      salary2: null,
      salary3: null,
      source: { id: 'arbeitnow', name: 'Arbeitnow', color: '#B45309' },
      url: raw.url || 'https://www.arbeitnow.com/',
      externeUrl: raw.url || null,
      detailsLoaded: true,
      detailsLoading: false,
      contact: extracted
    };
  }

  async function runSearch() {
    const token = ++state.searchToken;
    const profQueries = getActiveProfessionsList();
    state.was = (el.wasInput.value || '').trim();
    state.wo = (el.woInput.value || '').trim();
    state.radius = state.wo ? (el.radiusSelect.value === '0' ? '25' : el.radiusSelect.value) : '0';
    state.isLoading = true;
    state.activeSource = 'all';
    nudgeMascotState('search', 3800);
    renderPortalsHub();
    renderLoadingState();

    if (state.mode !== 'live') {
      const queriesLower = profQueries.map(p => p.toLowerCase());
      const cityQ = state.wo.toLowerCase();
      let liveStaticItems = [];

      if (state.mode === 'static_web') {
        try {
          if (!arbeitnowBrowserCache) {
            const anResp = await fetch('https://www.arbeitnow.com/api/job-board-api');
            if (anResp.ok) {
              const anJson = await anResp.json();
              arbeitnowBrowserCache = anJson.data || [];
            }
          }
          if (Array.isArray(arbeitnowBrowserCache)) {
            liveStaticItems = arbeitnowBrowserCache
              .filter(j => {
                const blob = `${j.title || ''} ${(j.tags || []).join(' ')} ${j.description || ''}`.toLowerCase();
                if (!/(ausbildung|azubi|auszubildend|duales studium)/i.test(blob)) return false;
                if (queriesLower.length > 0 && !queriesLower.some(q => blob.includes(q))) return false;
                if (cityQ && !String(j.location || '').toLowerCase().includes(cityQ)) return false;
                return true;
              })
              .slice(0, state.pageSize)
              .map(normalizeArbeitnowJob);
          }
        } catch (e) {}
      }

      if (token !== state.searchToken) return;

      let fallbackItems = window.FALLBACK_VACANCIES.map(v => JSON.parse(JSON.stringify(v)));
      if (queriesLower.length > 0) {
        const filtered = fallbackItems.filter(v => {
          const blob = `${v.title} ${v.profession} ${v.company} ${v.contact.shortSummary || ''}`.toLowerCase();
          return queriesLower.some(q => blob.includes(q));
        });
        if (filtered.length > 0) fallbackItems = filtered;
      }
      if (cityQ) {
        const filteredCity = fallbackItems.filter(v => `${v.city} ${v.region} ${v.plz}`.toLowerCase().includes(cityQ));
        if (filteredCity.length > 0) fallbackItems = filteredCity;
      }

      const items = liveStaticItems.length > 0 ? liveStaticItems.concat(fallbackItems) : fallbackItems;
      state.vacancies = items;
      state.totalUpstream = items.length;
      state.isLoading = false;
      renderAll();
      return;
    }

    try {
      const queriesToRun = profQueries.length > 0 ? profQueries : [''];
      const perQuerySize = Math.max(8, Math.ceil(state.pageSize / queriesToRun.length));

      const baWo = getSearchWoParam();
      const baPromises = queriesToRun.map(qStr => {
        const p = new URLSearchParams({
          page: String(state.page),
          size: String(Math.min(100, perQuerySize))
        });
        if (qStr) p.set('was', qStr);
        if (baWo) {
          p.set('wo', baWo);
          if (state.radius && state.radius !== '0') p.set('umkreis', state.radius);
        }
        return fetch(apiUrl(`/api/search?${p.toString()}`)).then(r => (r.ok ? r.json() : null)).catch(() => null);
      });

      const anPromise = state.page === 1
        ? fetch(apiUrl('/api/arbeitnow')).then(r => (r.ok ? r.json() : null)).catch(() => null)
        : Promise.resolve(null);

      const [baResults, anData] = await Promise.all([Promise.all(baPromises), anPromise]);
      if (token !== state.searchToken) return;

      const seenIds = new Set();
      let combined = [];
      let totalCount = 0;

      for (const baData of baResults) {
        if (!baData) continue;
        totalCount += baData.maxErgebnisse || (baData.ergebnisliste ? baData.ergebnisliste.length : 0);
        const list = baData.ergebnisliste || [];
        for (const raw of list) {
          const norm = normalizeBaJob(raw);
          if (!seenIds.has(norm.id)) {
            seenIds.add(norm.id);
            combined.push(norm);
          }
        }
      }

      if (anData && Array.isArray(anData.data)) {
        const queriesLower = profQueries.map(p => p.toLowerCase());
        const cityBase = state.wo.replace(/\(\d{5}\)/g, '').split(/[\/,]/)[0].trim().toLowerCase();
        const matchedAn = anData.data.filter(j => {
          const blob = `${j.title || ''} ${(j.tags || []).join(' ')} ${j.description || ''}`.toLowerCase();
          if (!/(ausbildung|azubi|auszubildend|duales studium)/i.test(blob)) return false;
          if (queriesLower.length > 0 && !queriesLower.some(q => blob.includes(q))) return false;
          if (cityBase && !String(j.location || '').toLowerCase().includes(cityBase)) return false;
          return true;
        }).slice(0, 6);
        for (const rawAn of matchedAn) {
          const normAn = normalizeArbeitnowJob(rawAn);
          if (!seenIds.has(normAn.id)) {
            seenIds.add(normAn.id);
            combined.push(normAn);
          }
        }
        totalCount += matchedAn.length;
      }

      state.vacancies = combined.slice(0, state.pageSize + 6);
      state.totalUpstream = totalCount;
      state.isLoading = false;
      renderAll();

      enrichVisibleVacancies(token);
    } catch (err) {
      if (token !== state.searchToken) return;
      state.isLoading = false;
      showToast(t('toastFetchErr'));
      state.vacancies = [];
      renderAll();
    }
  }

  async function enrichVisibleVacancies(token) {
    const baJobs = state.vacancies.filter(v => v.origin === 'ba' && v.refnr && !v.detailsLoaded);
    if (baJobs.length === 0) return;

    state.enrichingCount = baJobs.length;
    updateEnrichBanner();

    const chunkSize = 12;
    for (let i = 0; i < baJobs.length; i += chunkSize) {
      if (token !== state.searchToken) return;
      const chunk = baJobs.slice(i, i + chunkSize);
      chunk.forEach(v => { v.detailsLoading = true; });
      const refsParam = encodeURIComponent(chunk.map(v => v.refnr).join(','));

      try {
        const res = await fetch(apiUrl(`/api/details-batch?refs=${refsParam}`));
        if (token !== state.searchToken) return;
        if (res.ok) {
          const data = await res.json();
          const items = (data && data.items) || {};
          chunk.forEach(v => {
            const det = items[v.refnr];
            if (det) {
              v.contact = window.AusbildungExtractor.extractFromDetails(det, v);
              if (det.externeURL && !v.externeUrl) {
                v.externeUrl = det.externeURL;
                v.url = det.externeURL;
                v.source = window.AusbildungExtractor.detectSourcePortal(det.externeURL, det.allianzpartnerName);
              }
              if (v.contact.street) v.street = v.contact.street;
              if (v.contact.lat && v.contact.lng) {
                v.lat = v.contact.lat;
                v.lng = v.contact.lng;
              }
            }
            v.detailsLoaded = true;
            v.detailsLoading = false;
          });
        } else {
          chunk.forEach(v => { v.detailsLoaded = true; v.detailsLoading = false; });
        }
      } catch (e) {
        chunk.forEach(v => { v.detailsLoaded = true; v.detailsLoading = false; });
      }

      state.enrichingCount = Math.max(0, state.enrichingCount - chunk.length);
      updateEnrichBanner();
      renderAll();
    }
  }

  function updateEnrichBanner() {
    if (state.enrichingCount > 0) {
      el.enrichStatus.style.display = 'inline-flex';
      el.enrichStatus.textContent = t('enriching', { n: state.enrichingCount });
    } else {
      const list = getActiveDataset();
      const withEmail = list.filter(v => v.contact && v.contact.primaryEmail).length;
      if (list.length > 0) {
        el.enrichStatus.style.display = 'inline-flex';
        el.enrichStatus.textContent = t('directEmailFound', { with: withEmail, total: list.length });
      } else {
        el.enrichStatus.style.display = 'none';
      }
    }
  }

  async function extractExternalEmail(vacancy) {
    if (!vacancy || !vacancy.externeUrl || state.mode !== 'live') {
      showToast(t('toastLiveOnly'));
      return;
    }
    vacancy.extractingExternal = true;
    renderCards();
    try {
      const res = await fetch(apiUrl(`/api/extract?url=${encodeURIComponent(vacancy.externeUrl)}`));
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok && data.emails && data.emails.length > 0) {
          vacancy.contact.emails = data.emails;
          vacancy.contact.primaryEmail = data.emails[0];
          const rec = window.AusbildungExtractor.extractRecipient(data.text || '', vacancy.company, data.emails);
          if (rec) vacancy.contact.recipient = rec;
          showToast(t('toastEmailFound', { email: data.emails[0] }));
        } else {
          showToast(t('toastEmailHidden'));
        }
      }
    } catch (e) {
      showToast(t('toastExtractErr'));
    } finally {
      vacancy.extractingExternal = false;
      updateEnrichBanner();
      renderCards();
    }
  }

  function getActiveDataset() {
    if (state.showingSavedOnly) return Object.values(state.savedMap);
    return state.vacancies;
  }

  function getFilteredVacancies() {
    let list = getActiveDataset().slice();

    if (state.activeSource !== 'all') {
      list = list.filter(v => v.source && v.source.id === state.activeSource);
    }
    if (state.onlyEmail) {
      list = list.filter(v => v.contact && v.contact.primaryEmail);
    }
    if (state.onlySalary) {
      list = list.filter(v => Boolean(v.salary1 || v.salary2 || v.salary3));
    }
    if (!state.showDuales) {
      list = list.filter(v => !v.isDualesStudium);
    }
    if (state.hideOutdated) {
      list = list.filter(v => !window.AusbildungExtractor.checkVacancyValidity(v).isSuspicious);
    }
    if (state.germanFilter !== 'any') {
      list = list.filter(v => {
        const code = (v.contact && v.contact.germanCode) || null;
        if (state.germanFilter === 'none') return !code;
        if (state.germanFilter === 'b1') return code === 'A2' || code === 'B1';
        if (state.germanFilter === 'b2') return code === 'B2';
        if (state.germanFilter === 'c1') return code === 'C1' || code === 'C2';
        return true;
      });
    }
    if (state.englishFilter !== 'any') {
      list = list.filter(v => {
        const req = Boolean(v.contact && v.contact.englishRequired);
        return state.englishFilter === 'required' ? req : !req;
      });
    }
    if (state.schoolFilter !== 'any') {
      list = list.filter(v => {
        const deg = (v.contact && v.contact.degreeCode) || null;
        if (state.schoolFilter === 'NONE') return !deg || deg === 'KEINE_ANGABE' || deg === 'NICHT_RELEVANT';
        return deg === state.schoolFilter;
      });
    }

    if (state.sortBy === 'email_first') {
      list.sort((a, b) => {
        const ea = (a.contact && a.contact.primaryEmail) ? 0 : 1;
        const eb = (b.contact && b.contact.primaryEmail) ? 0 : 1;
        if (ea !== eb) return ea - eb;
        return (b.publishedDate || '').localeCompare(a.publishedDate || '');
      });
    } else if (state.sortBy === 'newest') {
      list.sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
    } else if (state.sortBy === 'salary_desc') {
      list.sort((a, b) => (b.salary1 || 0) - (a.salary1 || 0));
    }

    return list;
  }

  function renderLoadingState() {
    el.resultsCount.textContent = t('loadingList');
    el.enrichStatus.style.display = 'none';
    el.emptyState.style.display = 'none';
    el.paginationBar.style.display = 'none';
    el.openMapBtn.textContent = t('mapBtn');
    el.cardsGrid.innerHTML = Array.from({ length: 6 }).map(() => `
      <article class="card">
        <div class="loading-shimmer" style="width: 35%; height: 18px;"></div>
        <div class="loading-shimmer" style="width: 82%; height: 22px;"></div>
        <div class="contact-box">
          <div class="loading-shimmer" style="width: 75%;"></div>
          <div class="loading-shimmer" style="width: 65%;"></div>
          <div class="loading-shimmer" style="width: 55%;"></div>
        </div>
        <div class="loading-shimmer" style="width: 95%; height: 34px;"></div>
      </article>
    `).join('');
  }

  function renderSourceFilterBar() {
    const base = getActiveDataset();
    const counts = {};
    base.forEach(v => {
      const id = (v.source && v.source.id) || 'arbeitsagentur';
      if (!counts[id]) counts[id] = { id, name: v.source.name, color: v.source.color, count: 0 };
      counts[id].count += 1;
    });

    const entries = Object.values(counts).sort((a, b) => b.count - a.count);
    if (entries.length <= 1) {
      el.sourceFilterBar.innerHTML = '';
      return;
    }

    const pills = [
      `<button type="button" class="chip ${state.activeSource === 'all' ? 'active' : ''}" data-source="all">${escapeHtml(t('allSites'))} (${base.length})</button>`
    ].concat(entries.map(s => `
      <button type="button" class="chip ${state.activeSource === s.id ? 'active' : ''}" data-source="${escapeHtml(s.id)}">
        ${escapeHtml(s.name)} (${s.count})
      </button>
    `));

    el.sourceFilterBar.innerHTML = pills.join('');
    el.sourceFilterBar.querySelectorAll('.chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeSource = btn.dataset.source;
        renderAll();
      });
    });
  }

  function renderAll() {
    updateSavedCounter();
    updateEnrichBanner();
    renderSourceFilterBar();
    renderCards();
    renderPagination();
    if (el.mapModal.classList.contains('open') && mapInstance) {
      renderMapMarkers();
    }
  }

  function renderCards() {
    const filtered = getFilteredVacancies();
    const base = getActiveDataset();
    const mappedCount = filtered.filter(v => getVacancyCoords(v) !== null).length;
    el.openMapBtn.textContent = mappedCount > 0 ? `${t('mapBtn')} (${mappedCount})` : t('mapBtn');

    if (state.showingSavedOnly) {
      el.resultsCount.textContent = t('myListCount', { shown: filtered.length, total: base.length });
    } else if (state.totalUpstream > base.length) {
      el.resultsCount.textContent = t('shownOfTotal', { shown: filtered.length, total: I ? I.formatNumber(state.totalUpstream) : state.totalUpstream });
    } else {
      el.resultsCount.textContent = t('foundCount', { count: filtered.length });
    }

    if (filtered.length === 0) {
      el.cardsGrid.innerHTML = '';
      el.emptyState.style.display = 'block';
      if (state.showingSavedOnly && base.length === 0) {
        el.emptyTitle.textContent = t('emptySavedTitle');
        el.emptyDesc.textContent = t('emptySavedDesc');
      } else {
        el.emptyTitle.textContent = t('emptyFilterTitle');
        el.emptyDesc.textContent = t('emptyFilterDesc');
      }
      return;
    }

    el.emptyState.style.display = 'none';
    el.cardsGrid.innerHTML = filtered.map((v, idx) => renderCardHtml(v, idx)).join('');

    filtered.forEach(v => {
      const card = document.querySelector(`[data-card-id="${CSS.escape(v.id)}"]`);
      if (!card) return;

      const titleEl = card.querySelector('.card-title');
      if (titleEl) titleEl.addEventListener('click', () => openDetailModal(v));

      const detailBtn = card.querySelector('.js-detail-btn');
      if (detailBtn) detailBtn.addEventListener('click', () => openDetailModal(v));

      const saveBtn = card.querySelector('.js-save-btn');
      if (saveBtn) saveBtn.addEventListener('click', e => toggleSaved(v, e));

      const appliedBtn = card.querySelector('.js-applied-btn');
      if (appliedBtn) appliedBtn.addEventListener('click', e => toggleApplied(v, e));

      const copyBtn = card.querySelector('.js-copy-email');
      if (copyBtn) copyBtn.addEventListener('click', e => copyToClipboard(v.contact.primaryEmail, t('toastEmailCopied', { email: v.contact.primaryEmail }), e));

      const writeBtn = card.querySelector('.js-write-email');
      if (writeBtn) writeBtn.addEventListener('click', () => openEmailModal(v));

      const extBtn = card.querySelector('.js-extract-ext');
      if (extBtn) extBtn.addEventListener('click', () => extractExternalEmail(v));

      card.addEventListener('mouseenter', () => {
        if (window.AusbildungChibi && state.activeTab === 'search') {
          window.AusbildungChibi.reactToCard(card, v, false);
        }
      });
    });
  }

  function buildCompanyRowHtml(v) {
    const c = v.contact || {};
    const ci = c.companyInfo || window.AusbildungExtractor.extractCompanyInfo(c.fullDescription || '', null, v, c.emails || []);
    const typeLabel = window.AusbildungExtractor.getLocalizedCompanyType(ci.typeKey);
    const sizeHtml = ci.size ? `<span class="company-size-tag">${escapeHtml(t('employees', { n: ci.size }))}</span>` : '';
    const siteHtml = ci.website ? `<a class="company-site-link" href="${escapeHtml(ci.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('websiteLink'))}</a>` : '';
    const aboutHtml = ci.about ? `<p class="company-about-text">${escapeHtml(ci.about)}</p>` : '';

    return `
      <div class="contact-row">
        <span class="contact-label">${escapeHtml(t('lblAboutFirm'))}</span>
        <div>
          <div class="company-meta-line">
            <span class="company-type-tag">${escapeHtml(typeLabel)}</span>
            ${sizeHtml}
            ${siteHtml}
          </div>
          ${aboutHtml}
        </div>
      </div>
    `;
  }

  function renderCardHtml(v, idx) {
    const c = v.contact || {};
    const hasEmail = Boolean(c.primaryEmail);
    const isSaved = Boolean(state.savedMap[v.id]);
    const isApplied = Boolean(state.appliedMap[v.id]);
    const validity = window.AusbildungExtractor.checkVacancyValidity(v);
    const salaryText = formatSalaryRange(v);
    const startText = v.startDate ? window.AusbildungExtractor.formatDateDE(v.startDate) : null;
    const pubInfo = formatPublishedBadge(v.publishedDate);
    const locParts = [v.plz, v.city].filter(Boolean).join(' ');
    const fullCompanyLoc = [locParts, v.street].filter(Boolean).join(', ');
    const isEnriching = v.detailsLoading || (!v.detailsLoaded && v.origin === 'ba');
    const delayMs = Math.min((idx || 0) * 26, 300);
    const logoUrl = getLogoUrl(v);

    let emailContentHtml = '';
    if (isEnriching) {
      emailContentHtml = '<span class="loading-shimmer"></span>';
    } else if (hasEmail) {
      emailContentHtml = `
        <div class="email-line">
          <span class="email-pill">${escapeHtml(c.primaryEmail)}</span>
          <button type="button" class="btn btn-xs js-copy-email">${escapeHtml(t('btnCopy'))}</button>
        </div>
      `;
    } else {
      const canProbeExternal = v.externeUrl && state.mode === 'live';
      emailContentHtml = `
        <div class="no-email-note">
          <span>${escapeHtml(t('applyViaSite'))}</span>
          ${canProbeExternal ? `<button type="button" class="btn btn-xs js-extract-ext" ${v.extractingExternal ? 'disabled' : ''}>${escapeHtml(v.extractingExternal ? t('btnSearching') : t('btnFindEmail'))}</button>` : ''}
        </div>
      `;
    }

    const recipientText = c.recipient || `${t('hrFallback')} — ${v.company}`;
    const recipientHtml = isEnriching
      ? '<span class="loading-shimmer" style="width: 140px;"></span>'
      : escapeHtml(recipientText);

    const summaryText = window.AusbildungExtractor.formatLocalizedSummary(v);
    const benefits = window.AusbildungExtractor.getLocalizedBenefits(c.benefitTokens || c.benefits || []);
    const degLabel = window.AusbildungExtractor.getLocalizedDegree(c.degreeCode);

    return `
      <article class="card ${isApplied ? 'is-applied' : ''} ${validity.isSuspicious ? 'is-suspicious' : ''}" style="animation-delay:${delayMs}ms" data-card-id="${escapeHtml(v.id)}">
        <div class="card-top">
          <div class="card-title-wrap">
            <div class="card-badges">
              <span class="source-badge">
                <span class="portal-dot" style="background:${v.source ? v.source.color : '#A855F7'}"></span>
                ${escapeHtml(v.source ? v.source.name : 'Arbeitsagentur')}
              </span>
              ${v.isDualesStudium ? `<span class="duales-badge">${escapeHtml(t('badgeDuales'))}</span>` : ''}
              ${pubInfo ? `<span class="date-badge ${pubInfo.isFresh ? 'fresh' : ''}">🕒 ${escapeHtml(t('badgeUploaded'))}: ${escapeHtml(pubInfo.text)}</span>` : ''}
              ${startText ? `<span class="source-badge">📅 ${escapeHtml(t('badgeStart'))}: ${escapeHtml(startText)}</span>` : ''}
              ${isApplied ? `<span class="applied-badge">${escapeHtml(t('badgeApplied'))}</span>` : ''}
            </div>
            <div class="card-title-row">
              ${logoUrl ? `<img class="company-logo" src="${escapeHtml(logoUrl)}" alt="" loading="lazy" onerror="this.remove()" />` : ''}
              <h3 class="card-title">${escapeHtml(v.title)}</h3>
            </div>
          </div>
          <div class="card-actions-top">
            <button type="button" class="icon-btn js-save-btn ${isSaved ? 'saved' : ''}">${isSaved ? '★' : '☆'}</button>
            <button type="button" class="icon-btn js-applied-btn ${isApplied ? 'applied' : ''}">✓</button>
          </div>
        </div>

        ${validity.isSuspicious ? `<div class="suspicious-banner">${escapeHtml(t(validity.reasonKey, validity.reasonVars))}</div>` : ''}

        <div class="contact-box ${hasEmail ? 'has-email' : ''}">
          <div class="contact-row">
            <span class="contact-label">${escapeHtml(t('lblFirm'))}</span>
            <span class="contact-value">
              ${escapeHtml(v.company)}
              ${fullCompanyLoc ? `<span class="contact-sub"> · ${escapeHtml(fullCompanyLoc)}</span>` : ''}
            </span>
          </div>
          ${buildCompanyRowHtml(v)}
          <div class="contact-row">
            <span class="contact-label">${escapeHtml(t('lblRecipient'))}</span>
            <span class="contact-value">${recipientHtml}</span>
          </div>
          <div class="contact-row">
            <span class="contact-label">${escapeHtml(t('lblEmail'))}</span>
            <div>${emailContentHtml}</div>
          </div>
          ${c.phone ? `
          <div class="contact-row">
            <span class="contact-label">${escapeHtml(t('lblPhone'))}</span>
            <span class="contact-value" style="font-family:var(--font-mono); font-size:12.5px;">${escapeHtml(c.phone)}</span>
          </div>` : ''}
        </div>

        <p class="card-summary">${escapeHtml(summaryText)}</p>

        <div class="meta-pills">
          ${salaryText ? `<span class="meta-pill salary">💶 ${escapeHtml(salaryText)}</span>` : ''}
          ${c.germanLevel ? `<span class="meta-pill lang">🇩🇪 ${escapeHtml(c.germanLevel)}</span>` : ''}
          ${c.englishRequired ? `<span class="meta-pill lang">🇬🇧 ${escapeHtml(c.englishLabel || 'English')}</span>` : ''}
          ${degLabel && c.degreeCode && c.degreeCode !== 'KEINE_ANGABE' && c.degreeCode !== 'NICHT_RELEVANT' ? `<span class="meta-pill">🎓 ${escapeHtml(degLabel)}</span>` : ''}
          ${c.deadline ? `<span class="meta-pill deadline">⏰ ${escapeHtml(c.deadline)}</span>` : ''}
          ${benefits.slice(0, 3).map(b => `<span class="meta-pill">${escapeHtml(b)}</span>`).join('')}
        </div>

        <div class="card-footer">
          <div class="card-footer-left">
            ${hasEmail
              ? `<button type="button" class="btn btn-emerald btn-sm js-write-email">${escapeHtml(t('btnWriteBewerbung'))}</button>`
              : `<a class="btn btn-primary btn-sm" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('btnApplySite'))}</a>`
            }
          </div>
          <div class="card-footer-right">
            <button type="button" class="btn btn-sm js-detail-btn">${escapeHtml(t('btnDetails'))}</button>
            <a class="btn btn-ghost btn-sm" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('btnOriginal'))}</a>
          </div>
        </div>
      </article>
    `;
  }

  function renderPagination() {
    if (state.showingSavedOnly || state.mode !== 'live' || state.totalUpstream <= state.pageSize) {
      el.paginationBar.style.display = 'none';
      return;
    }
    const maxPages = Math.ceil(state.totalUpstream / state.pageSize);
    el.paginationBar.style.display = 'flex';
    el.prevPageBtn.disabled = state.page <= 1;
    el.nextPageBtn.disabled = state.page >= maxPages;
    el.pageIndicator.textContent = t('pageOf', { page: state.page, max: I ? I.formatNumber(maxPages) : maxPages });
  }

  function toggleSaved(v, evt) {
    if (state.savedMap[v.id]) {
      delete state.savedMap[v.id];
      showToast(t('toastRemoved'));
    } else {
      state.savedMap[v.id] = JSON.parse(JSON.stringify(v));
      if (window.AusbildungFX) window.AusbildungFX.launchSparkles(evt);
      showToast(t('toastSaved'));
    }
    saveStorage(STORAGE_SAVED, state.savedMap);
    renderAll();
  }

  function toggleApplied(v, evt) {
    if (state.appliedMap[v.id]) {
      delete state.appliedMap[v.id];
      showToast(t('toastUnapplied'));
    } else {
      state.appliedMap[v.id] = new Date().toISOString().slice(0, 10);
      if (!state.savedMap[v.id]) {
        state.savedMap[v.id] = JSON.parse(JSON.stringify(v));
        saveStorage(STORAGE_SAVED, state.savedMap);
      }
      if (window.AusbildungFX) window.AusbildungFX.launchConfetti(evt);
      showToast(t('toastApplied'));
    }
    saveStorage(STORAGE_APPLIED, state.appliedMap);
    renderAll();
  }

  function updateSavedCounter() {
    const count = Object.keys(state.savedMap).length;
    el.savedCountBadge.textContent = String(count);
    el.savedViewBtn.classList.toggle('btn-primary', state.showingSavedOnly);
  }

  async function openDetailModal(v) {
    el.detailModalTitle.textContent = v.title;
    el.detailModalSub.textContent = `${v.company} · ${[v.plz, v.city].filter(Boolean).join(' ')} · ${v.source ? v.source.name : 'Arbeitsagentur'}`;
    el.detailModal.classList.add('open');

    if (v.origin === 'ba' && !v.detailsLoaded && state.mode === 'live') {
      el.detailModalBody.innerHTML = `<div style="padding:18px; color: var(--ink-muted);">${escapeHtml(t('modalLoadingDetails'))}</div>`;
      try {
        const res = await fetch(apiUrl(`/api/details?refnr=${encodeURIComponent(v.refnr)}`));
        if (res.ok) {
          const det = await res.json();
          v.contact = window.AusbildungExtractor.extractFromDetails(det, v);
          if (v.contact.lat && v.contact.lng) {
            v.lat = v.contact.lat;
            v.lng = v.contact.lng;
          }
          v.detailsLoaded = true;
          renderAll();
        }
      } catch (e) {}
    }

    const c = v.contact || {};
    const ci = c.companyInfo || window.AusbildungExtractor.extractCompanyInfo(c.fullDescription || '', null, v, c.emails || []);
    const typeLabel = window.AusbildungExtractor.getLocalizedCompanyType(ci.typeKey);
    const degLabel = window.AusbildungExtractor.getLocalizedDegree(c.degreeCode);
    const logoUrl = getLogoUrl(v);
    const salaryLines = [
      v.salary1 ? `${t('yearLabel', { n: 1 })}: ${formatMoney(v.salary1)}` : null,
      v.salary2 ? `${t('yearLabel', { n: 2 })}: ${formatMoney(v.salary2)}` : null,
      v.salary3 ? `${t('yearLabel', { n: 3 })}: ${formatMoney(v.salary3)}` : null
    ].filter(Boolean).join(' · ');

    const pubInfo = formatPublishedBadge(v.publishedDate);
    const validity = window.AusbildungExtractor.checkVacancyValidity(v);
    const updatedPart = v.updatedDate && v.updatedDate !== v.publishedDate
      ? ` (${t('updatedWord')} ${window.AusbildungExtractor.formatDateDE(v.updatedDate)})`
      : '';

    el.detailModalBody.innerHTML = `
      ${validity.isSuspicious ? `<div class="suspicious-banner">${escapeHtml(t(validity.reasonKey, validity.reasonVars))}</div>` : ''}
      <div class="contact-box ${c.primaryEmail ? 'has-email' : ''}">
        <div class="contact-row">
          <span class="contact-label">${escapeHtml(t('lblFirm'))}</span>
          <span class="contact-value" style="display:flex;align-items:center;gap:8px;">
            ${logoUrl ? `<img class="company-logo" src="${escapeHtml(logoUrl)}" alt="" onerror="this.remove()" />` : ''}
            <span>${escapeHtml(v.company)}</span>
          </span>
        </div>
        <div class="contact-row">
          <span class="contact-label">${escapeHtml(t('lblAddress'))}</span>
          <span class="contact-value">${escapeHtml([v.street, v.plz, v.city, v.region].filter(Boolean).join(', ') || 'Deutschland')}</span>
        </div>
        <div class="contact-row">
          <span class="contact-label">${escapeHtml(t('lblRecipient'))}</span>
          <span class="contact-value">${escapeHtml(c.recipient || `${t('hrFallback')} — ${v.company}`)}</span>
        </div>
        <div class="contact-row">
          <span class="contact-label">${escapeHtml(t('lblEmail'))}</span>
          <div class="email-line">
            ${c.emails && c.emails.length > 0
              ? c.emails.map(em => `<span class="email-pill">${escapeHtml(em)}</span>`).join('')
              : `<span style="color:var(--ink-secondary)">${escapeHtml(t('applyViaSite'))}</span>`}
          </div>
        </div>
        ${c.phone ? `<div class="contact-row"><span class="contact-label">${escapeHtml(t('lblPhone'))}</span><span class="contact-value">${escapeHtml(c.phone)}</span></div>` : ''}
        ${pubInfo ? `<div class="contact-row"><span class="contact-label">${escapeHtml(t('lblUploaded'))}</span><span class="contact-value">${escapeHtml(pubInfo.text + updatedPart)}</span></div>` : ''}
        ${salaryLines ? `<div class="contact-row"><span class="contact-label">${escapeHtml(t('lblSalary'))}</span><span class="contact-value">${escapeHtml(salaryLines)}</span></div>` : ''}
        ${degLabel ? `<div class="contact-row"><span class="contact-label">${escapeHtml(t('lblSchool'))}</span><span class="contact-value">${escapeHtml(degLabel)}</span></div>` : ''}
        ${c.germanLevel ? `<div class="contact-row"><span class="contact-label">${escapeHtml(t('lblLang'))}</span><span class="contact-value">${escapeHtml(c.germanLevel)}</span></div>` : ''}
        ${c.deadline ? `<div class="contact-row"><span class="contact-label">${escapeHtml(t('lblDeadline'))}</span><span class="contact-value">${escapeHtml(c.deadline)}</span></div>` : ''}
      </div>

      <div>
        <div class="modal-section-title">${escapeHtml(t('modalCompanyTitle'))}</div>
        <div class="company-meta-line" style="margin-bottom:6px;">
          <span class="company-type-tag">${escapeHtml(typeLabel)}</span>
          ${ci.size ? `<span class="company-size-tag">${escapeHtml(t('employees', { n: ci.size }))}</span>` : ''}
          ${ci.website ? `<a class="company-site-link" href="${escapeHtml(ci.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('websiteLink'))}</a>` : ''}
          ${ci.kununuUrl ? `<a class="company-site-link" href="${escapeHtml(ci.kununuUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('reviewsLink'))}</a>` : ''}
        </div>
        ${ci.about ? `<p style="margin:0; font-size:13.8px; color:var(--ink-secondary);">${escapeHtml(ci.about)}</p>` : ''}
      </div>

      <div>
        <div class="modal-section-title">${escapeHtml(t('modalSummaryTitle'))}</div>
        <p style="margin:0; font-size:14px; color:var(--ink);">${escapeHtml(window.AusbildungExtractor.formatLocalizedSummary(v))}</p>
      </div>

      <div>
        <div class="modal-section-title">${escapeHtml(t('modalFullDescTitle'))}</div>
        <div class="full-desc">${escapeHtml(c.fullDescription || t('modalFullDescFallback'))}</div>
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
        ${c.primaryEmail ? `<button type="button" class="btn btn-emerald btn-sm" id="modalOpenBewerbung">${escapeHtml(t('btnWriteBewerbung'))}</button>` : ''}
        <a class="btn btn-primary btn-sm" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('btnOriginal'))}</a>
      </div>
    `;

    const bewBtn = document.getElementById('modalOpenBewerbung');
    if (bewBtn) {
      bewBtn.addEventListener('click', () => {
        el.detailModal.classList.remove('open');
        openEmailModal(v);
      });
    }
  }

  function openEmailModal(v) {
    state.currentEmailVacancy = v;
    const tpl = window.AusbildungExtractor.buildBewerbungTemplate(v);
    const c = v.contact || {};

    el.emailModalSub.textContent = `${v.company} · ${v.title}`;
    el.emailModalRecipientCard.innerHTML = `
      <div class="contact-row">
        <span class="contact-label">${escapeHtml(t('lblFirm'))}</span>
        <span class="contact-value">${escapeHtml(v.company)}</span>
      </div>
      <div class="contact-row">
        <span class="contact-label">${escapeHtml(t('lblRecipient'))}</span>
        <span class="contact-value">${escapeHtml(c.recipient || t('hrShort'))}</span>
      </div>
      <div class="contact-row">
        <span class="contact-label">${escapeHtml(t('lblEmail'))}</span>
        <div class="email-line">
          <span class="email-pill">${escapeHtml(tpl.to)}</span>
          <button type="button" class="btn btn-xs" id="modalCopyAddrBtn">${escapeHtml(t('btnCopyAddr'))}</button>
        </div>
      </div>
    `;

    el.emailSubjectInput.value = tpl.subject;
    el.emailBodyTextarea.value = tpl.body;
    updateMailtoHref();

    const copyAddr = document.getElementById('modalCopyAddrBtn');
    if (copyAddr) {
      copyAddr.addEventListener('click', e => copyToClipboard(tpl.to, t('toastEmailCopied', { email: tpl.to }), e));
    }

    el.emailModal.classList.add('open');
  }

  function updateMailtoHref() {
    const v = state.currentEmailVacancy;
    if (!v || !v.contact || !v.contact.primaryEmail) return;
    const to = v.contact.primaryEmail;
    const subj = el.emailSubjectInput.value;
    const body = el.emailBodyTextarea.value;
    el.openMailtoBtn.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  }

  function getVacancyCoords(v) {
    if (typeof v.lat === 'number' && typeof v.lng === 'number' && !isNaN(v.lat) && !isNaN(v.lng)) {
      return [v.lat, v.lng];
    }
    const fallback = window.AusbildungSuggestions && window.AusbildungSuggestions.lookupCityCoords(v.city);
    return fallback || null;
  }

  function loadLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    if (leafletPromise) return leafletPromise;

    leafletPromise = new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => resolve(window.L);
      script.onerror = () => {
        leafletPromise = null;
        reject(new Error('Leaflet failed to load'));
      };
      document.head.appendChild(script);
    });

    return leafletPromise;
  }

  async function openMapModal() {
    el.mapModal.classList.add('open');
    const filtered = getFilteredVacancies();
    const mapped = filtered.filter(v => getVacancyCoords(v) !== null);
    el.mapModalSub.textContent = t('mapCountNote', { shown: mapped.length, total: filtered.length });

    if (!mapInstance) {
      el.vacanciesMap.innerHTML = `<div class="map-placeholder">${escapeHtml(t('mapLoading'))}</div>`;
    }

    try {
      const L = await loadLeaflet();
      if (!mapInstance) {
        el.vacanciesMap.innerHTML = '';
        mapInstance = L.map(el.vacanciesMap, { zoomControl: true }).setView([51.1657, 10.4515], 6);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          attribution: '&copy; OpenStreetMap'
        }).addTo(mapInstance);
        mapLayerGroup = L.layerGroup().addTo(mapInstance);
      }

      renderMapMarkers();
      setTimeout(() => {
        if (mapInstance) mapInstance.invalidateSize();
      }, 120);
    } catch (e) {
      el.vacanciesMap.innerHTML = `<div class="map-placeholder">${escapeHtml(t('toastFetchErr'))}</div>`;
    }
  }

  function renderMapMarkers() {
    if (!mapInstance || !mapLayerGroup || !window.L) return;
    const L = window.L;
    mapLayerGroup.clearLayers();

    const filtered = getFilteredVacancies();
    const bounds = [];
    const coordUsage = {};
    let mappedCount = 0;

    filtered.forEach(v => {
      const coords = getVacancyCoords(v);
      if (!coords) return;
      mappedCount += 1;

      const key = `${coords[0].toFixed(4)},${coords[1].toFixed(4)}`;
      const dupIndex = coordUsage[key] || 0;
      coordUsage[key] = dupIndex + 1;

      let lat = coords[0];
      let lng = coords[1];
      if (dupIndex > 0) {
        const angle = dupIndex * 2.39996;
        const radius = 0.0024 * Math.sqrt(dupIndex);
        lat += Math.cos(angle) * radius;
        lng += Math.sin(angle) * radius * 1.45;
      }

      const c = v.contact || {};
      const hasEmail = Boolean(c.primaryEmail);
      const validity = window.AusbildungExtractor.checkVacancyValidity(v);
      const pinColor = validity.isSuspicious ? '#DC2626' : (hasEmail ? '#0F766E' : '#A855F7');
      const marker = L.circleMarker([lat, lng], {
        radius: hasEmail ? 10 : 8.5,
        fillColor: pinColor,
        color: '#FFFFFF',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.95
      });

      const salaryText = formatSalaryRange(v);
      const popupEl = document.createElement('div');
      popupEl.className = 'map-popup';
      popupEl.innerHTML = `
        <div class="map-popup-title">${escapeHtml(v.title)}</div>
        <div class="map-popup-company">${escapeHtml(v.company)}${v.city ? ` · ${escapeHtml([v.plz, v.city].filter(Boolean).join(' '))}` : ''}</div>
        ${validity.isSuspicious ? `<div style="font-size:11.5px; font-weight:700; color:#B91C1C; background:#FEF2F2; border:1px solid #FECACA; border-radius:6px; padding:3px 7px; margin-bottom:6px;">${escapeHtml(t(validity.reasonKey, validity.reasonVars))}</div>` : ''}
        ${hasEmail ? `<div class="map-popup-email">${escapeHtml(c.primaryEmail)}</div>` : ''}
        ${salaryText ? `<div style="font-size:12px; font-weight:700; color:#7E22CE; margin-bottom:4px;">💶 ${escapeHtml(salaryText)}</div>` : ''}
        <div class="map-popup-actions">
          ${hasEmail ? `<button type="button" class="map-popup-btn primary js-map-bew">${escapeHtml(t('btnWriteBewerbung'))}</button>` : ''}
          <button type="button" class="map-popup-btn js-map-det">${escapeHtml(t('btnDetails'))}</button>
          <a class="map-popup-btn" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('btnOriginal'))}</a>
        </div>
      `;

      const bewBtn = popupEl.querySelector('.js-map-bew');
      if (bewBtn) {
        bewBtn.addEventListener('click', () => {
          el.mapModal.classList.remove('open');
          openEmailModal(v);
        });
      }
      const detBtn = popupEl.querySelector('.js-map-det');
      if (detBtn) {
        detBtn.addEventListener('click', () => {
          el.mapModal.classList.remove('open');
          openDetailModal(v);
        });
      }

      marker.bindPopup(popupEl, { maxWidth: 310 });
      marker.addTo(mapLayerGroup);
      bounds.push([lat, lng]);
    });

    el.mapModalSub.textContent = t('mapCountNote', { shown: mappedCount, total: filtered.length });

    if (bounds.length === 1) {
      mapInstance.setView(bounds[0], 13);
    } else if (bounds.length > 1) {
      mapInstance.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    } else {
      mapInstance.setView([51.1657, 10.4515], 6);
    }
  }

  function exportCsv() {
    const list = getFilteredVacancies();
    if (list.length === 0) {
      showToast(t('toastCsvEmpty'));
      return;
    }
    const headers = (I && I.dict().csvHeaders) || ['Профессия', 'Фирма', 'О фирме', 'Город', 'Кому отправлять', 'E-mail', 'Телефон', 'Зарплата', 'Старт', 'Дата загрузки', 'Краткое описание', 'Источник', 'Ссылка', 'Статус'];
    const rows = list.map(v => {
      const c = v.contact || {};
      const ci = c.companyInfo || {};
      const aboutFirm = [window.AusbildungExtractor.getLocalizedCompanyType(ci.typeKey), ci.about || ''].filter(Boolean).join(' — ');
      return [
        v.title,
        v.company,
        aboutFirm,
        [v.plz, v.city].filter(Boolean).join(' '),
        c.recipient || '',
        c.primaryEmail || '',
        c.phone || '',
        formatSalaryRange(v) || '',
        v.startDate ? window.AusbildungExtractor.formatDateDE(v.startDate) : '',
        v.publishedDate ? window.AusbildungExtractor.formatDateDE(v.publishedDate) : '',
        window.AusbildungExtractor.formatLocalizedSummary(v),
        v.source ? v.source.name : '',
        v.url || '',
        state.appliedMap[v.id] ? `${t('badgeApplied')} (${state.appliedMap[v.id]})` : (state.savedMap[v.id] ? '★' : '')
      ].map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(';');
    });

    const csv = '\uFEFF' + headers.join(';') + '\r\n' + rows.join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ausbildung_contacts_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(t('toastCsvDone', { n: list.length }));
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    if (el.themeToggleBtn) {
      el.themeToggleBtn.textContent = isDark ? t('themeLight') : t('themeDark');
    }
    if (el.themeColorMeta) {
      el.themeColorMeta.setAttribute('content', isDark ? '#120D1D' : '#A855F7');
    }
    try { localStorage.setItem(STORAGE_THEME, isDark ? 'dark' : 'light'); } catch (e) {}
  }

  function initTheme() {
    let saved = 'light';
    try { saved = localStorage.getItem(STORAGE_THEME) || 'light'; } catch (e) {}
    applyTheme(saved === 'dark' ? 'dark' : 'light');
  }

  const MASCOT_SEQUENCE = [
    { name: 'search', duration: 3800 },
    { name: 'type', duration: 4200 },
    { name: 'think', duration: 3800 }
  ];
  let mascotIndex = 0;
  let mascotTimer = null;

  function setMascotState(name) {
    if (!el.heroMascotStage) return;
    el.heroMascotStage.classList.remove('state-search', 'state-type', 'state-think');
    el.heroMascotStage.classList.add(`state-${name}`);
  }

  function scheduleNextMascotStep() {
    clearTimeout(mascotTimer);
    if (window.AusbildungSettings && !window.AusbildungSettings.get().heroMascotAnimated) {
      if (el.heroMascotStage) el.heroMascotStage.classList.add('anim-paused');
      setMascotState('type');
      return;
    }
    if (el.heroMascotStage) el.heroMascotStage.classList.remove('anim-paused');
    const step = MASCOT_SEQUENCE[mascotIndex];
    setMascotState(step.name);
    mascotTimer = setTimeout(() => {
      mascotIndex = (mascotIndex + 1) % MASCOT_SEQUENCE.length;
      scheduleNextMascotStep();
    }, step.duration);
  }

  function nudgeMascotState(name, holdMs) {
    if (window.AusbildungSettings && !window.AusbildungSettings.get().heroMascotAnimated) return;
    const idx = MASCOT_SEQUENCE.findIndex(s => s.name === name);
    if (idx >= 0) mascotIndex = idx;
    clearTimeout(mascotTimer);
    setMascotState(name);
    mascotTimer = setTimeout(() => {
      mascotIndex = (mascotIndex + 1) % MASCOT_SEQUENCE.length;
      scheduleNextMascotStep();
    }, holdMs || 3800);
  }

  function initMascotAnimation() {
    if (!el.heroMascotStage) return;
    scheduleNextMascotStep();
    el.heroMascotStage.addEventListener('click', e => {
      mascotIndex = (mascotIndex + 1) % MASCOT_SEQUENCE.length;
      scheduleNextMascotStep();
      if (window.AusbildungFX) window.AusbildungFX.launchSparkles(e);
    });
    if (window.AusbildungSettings) {
      window.AusbildungSettings.onChange(s => {
        if (s.heroMascotAnimated) {
          scheduleNextMascotStep();
        } else {
          clearTimeout(mascotTimer);
          if (el.heroMascotStage) el.heroMascotStage.classList.add('anim-paused');
          setMascotState('type');
        }
        if (!s.rememberSearch) {
          try { localStorage.removeItem(STORAGE_LAST_SEARCH); } catch (e) {}
        }
      });
    }
  }

  function bindEvents() {
    if (el.brandHomeBtn) {
      el.brandHomeBtn.addEventListener('click', e => {
        e.preventDefault();
        if (state.showingSavedOnly) {
          state.showingSavedOnly = false;
          state.activeSource = 'all';
          renderAll();
        }
        switchTab('search');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    el.mainTabs.querySelectorAll('.main-tab').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    el.langSwitch.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!I) return;
        I.setLang(btn.dataset.lang);
        applyStaticTranslations();
        renderAll();
      });
    });

    if (el.themeToggleBtn) {
      el.themeToggleBtn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        applyTheme(isDark ? 'light' : 'dark');
      });
    }

    el.searchForm.addEventListener('submit', e => {
      e.preventDefault();
      const typed = (el.wasInput.value || '').trim();
      if (typed && typed.includes(',')) {
        typed.split(',').map(s => s.trim()).filter(Boolean).forEach(p => {
          if (state.selectedProfessions.length < 5 && !state.selectedProfessions.some(x => x.toLowerCase() === p.toLowerCase())) {
            state.selectedProfessions.push(p);
          }
        });
        el.wasInput.value = '';
        if (wasAutocomplete) wasAutocomplete.updateClearBtn();
      }
      state.showingSavedOnly = false;
      state.page = 1;
      if (window.AusbildungStats) window.AusbildungStats.invalidate();
      persistLastSearch();
      renderSelectedProfessions();
      updateActiveProfessionChip();
      runSearch();
    });

    el.wasInput.addEventListener('input', () => {
      nudgeMascotState('type', 3600);
      updateActiveProfessionChip();
      renderPortalsHub();
    });
    el.woInput.addEventListener('input', () => {
      nudgeMascotState('type', 3600);
      const val = (el.woInput.value || '').trim();
      const plzM = val.match(/\b(\d{5})\b/);
      state.woPlz = plzM ? plzM[1] : '';
      if (val && el.radiusSelect.value === '0') {
        el.radiusSelect.value = '25';
      } else if (!val) {
        el.radiusSelect.value = '0';
      }
      renderPortalsHub();
    });

    el.openMapBtn.addEventListener('click', openMapModal);

    el.pageSizeSelect.addEventListener('change', () => {
      state.pageSize = Number(el.pageSizeSelect.value) || 20;
      state.page = 1;
      runSearch();
    });

    el.onlyEmailToggle.addEventListener('change', () => {
      state.onlyEmail = el.onlyEmailToggle.checked;
      el.onlyEmailWrap.classList.toggle('checked', state.onlyEmail);
      renderAll();
    });

    el.onlySalaryToggle.addEventListener('change', () => {
      state.onlySalary = el.onlySalaryToggle.checked;
      el.onlySalaryWrap.classList.toggle('checked', state.onlySalary);
      renderAll();
    });

    el.showDualesToggle.addEventListener('change', () => {
      state.showDuales = el.showDualesToggle.checked;
      el.showDualesWrap.classList.toggle('checked', state.showDuales);
      renderAll();
    });

    el.hideOutdatedToggle.addEventListener('change', () => {
      state.hideOutdated = el.hideOutdatedToggle.checked;
      el.hideOutdatedWrap.classList.toggle('checked', state.hideOutdated);
      renderAll();
    });

    el.germanFilterSelect.addEventListener('change', () => {
      state.germanFilter = el.germanFilterSelect.value;
      el.germanFilterSelect.classList.toggle('active-filter', state.germanFilter !== 'any');
      renderAll();
    });

    el.englishFilterSelect.addEventListener('change', () => {
      state.englishFilter = el.englishFilterSelect.value;
      el.englishFilterSelect.classList.toggle('active-filter', state.englishFilter !== 'any');
      renderAll();
    });

    el.schoolFilterSelect.addEventListener('change', () => {
      state.schoolFilter = el.schoolFilterSelect.value;
      el.schoolFilterSelect.classList.toggle('active-filter', state.schoolFilter !== 'any');
      renderAll();
    });

    el.sortSelect.addEventListener('change', () => {
      state.sortBy = el.sortSelect.value;
      renderAll();
    });

    el.savedViewBtn.addEventListener('click', () => {
      switchTab('search');
      state.showingSavedOnly = !state.showingSavedOnly;
      state.activeSource = 'all';
      renderAll();
    });

    el.exportCsvBtn.addEventListener('click', exportCsv);

    el.resetFiltersBtn.addEventListener('click', () => {
      state.showingSavedOnly = false;
      state.activeSource = 'all';
      state.onlyEmail = false;
      state.onlySalary = false;
      state.showDuales = true;
      state.hideOutdated = false;
      state.germanFilter = 'any';
      state.englishFilter = 'any';
      state.schoolFilter = 'any';
      el.onlyEmailToggle.checked = false;
      el.onlySalaryToggle.checked = false;
      el.showDualesToggle.checked = true;
      el.hideOutdatedToggle.checked = false;
      el.onlyEmailWrap.classList.remove('checked');
      el.onlySalaryWrap.classList.remove('checked');
      el.showDualesWrap.classList.add('checked');
      el.hideOutdatedWrap.classList.remove('checked');
      el.germanFilterSelect.value = 'any';
      el.englishFilterSelect.value = 'any';
      el.schoolFilterSelect.value = 'any';
      el.germanFilterSelect.classList.remove('active-filter');
      el.englishFilterSelect.classList.remove('active-filter');
      el.schoolFilterSelect.classList.remove('active-filter');
      renderAll();
    });

    el.retryLiveBtn.addEventListener('click', async () => {
      await detectBackendMode();
      if (state.mode === 'live') {
        showToast(t('toastServerOk'));
        runSearch();
      } else {
        showToast(t('toastServerFail'));
      }
    });

    el.prevPageBtn.addEventListener('click', () => {
      if (state.page > 1) {
        state.page -= 1;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        runSearch();
      }
    });

    el.nextPageBtn.addEventListener('click', () => {
      state.page += 1;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      runSearch();
    });

    el.closeDetailModal.addEventListener('click', () => el.detailModal.classList.remove('open'));
    el.detailModal.addEventListener('click', e => { if (e.target === el.detailModal) el.detailModal.classList.remove('open'); });

    el.closeEmailModal.addEventListener('click', () => el.emailModal.classList.remove('open'));
    el.emailModal.addEventListener('click', e => { if (e.target === el.emailModal) el.emailModal.classList.remove('open'); });

    el.closeMapModal.addEventListener('click', () => el.mapModal.classList.remove('open'));
    el.mapModal.addEventListener('click', e => { if (e.target === el.mapModal) el.mapModal.classList.remove('open'); });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        el.detailModal.classList.remove('open');
        el.emailModal.classList.remove('open');
        el.mapModal.classList.remove('open');
      }
    });

    el.emailSubjectInput.addEventListener('input', updateMailtoHref);
    el.emailBodyTextarea.addEventListener('input', updateMailtoHref);

    el.copyEmailFullBtn.addEventListener('click', e => {
      const full = `Betreff: ${el.emailSubjectInput.value}\n\n${el.emailBodyTextarea.value}`;
      copyToClipboard(full, t('toastTextCopied'), e);
    });

    el.markAppliedFromModalBtn.addEventListener('click', e => {
      if (state.currentEmailVacancy) {
        if (!state.appliedMap[state.currentEmailVacancy.id]) {
          toggleApplied(state.currentEmailVacancy, e);
        }
        el.emailModal.classList.remove('open');
      }
    });
  }

  async function boot() {
    initTheme();
    initControls();
    bindEvents();
    initMascotAnimation();
    await detectBackendMode();
    runSearch();
  }

  boot();
})();
