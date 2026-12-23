(function () {
  const STORAGE_SAVED = 'ausbildunghub_saved_v1';
  const STORAGE_APPLIED = 'ausbildunghub_applied_v1';
  const STORAGE_THEME = 'ausbildunghub_theme_v1';
  const API_BASE = String(window.API_BASE || '').replace(/\/+$/, '');
  const apiUrl = path => `${API_BASE}${path}`;
  let arbeitnowBrowserCache = null;

  const state = {
    mode: 'checking',
    was: 'Fachinformatiker',
    wo: 'Berlin',
    radius: '25',
    page: 1,
    pageSize: 20,
    totalUpstream: 0,
    vacancies: [],
    activeSource: 'all',
    onlyEmail: false,
    onlySalary: false,
    sortBy: 'email_first',
    showingSavedOnly: false,
    savedMap: loadStorage(STORAGE_SAVED),
    appliedMap: loadStorage(STORAGE_APPLIED),
    currentEmailVacancy: null,
    isLoading: false,
    enrichingCount: 0,
    searchToken: 0
  };

  const el = {
    modePill: document.getElementById('modePill'),
    modeText: document.getElementById('modeText'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeColorMeta: document.getElementById('themeColorMeta'),
    savedViewBtn: document.getElementById('savedViewBtn'),
    savedCountBadge: document.getElementById('savedCountBadge'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    searchForm: document.getElementById('searchForm'),
    wasInput: document.getElementById('wasInput'),
    wasClearBtn: document.getElementById('wasClearBtn'),
    wasDropdown: document.getElementById('wasDropdown'),
    woInput: document.getElementById('woInput'),
    woClearBtn: document.getElementById('woClearBtn'),
    woDropdown: document.getElementById('woDropdown'),
    radiusSelect: document.getElementById('radiusSelect'),
    searchBtn: document.getElementById('searchBtn'),
    professionChips: document.getElementById('professionChips'),
    portalsGrid: document.getElementById('portalsGrid'),
    demoBanner: document.getElementById('demoBanner'),
    retryLiveBtn: document.getElementById('retryLiveBtn'),
    resultsCount: document.getElementById('resultsCount'),
    enrichStatus: document.getElementById('enrichStatus'),
    onlyEmailToggle: document.getElementById('onlyEmailToggle'),
    onlyEmailWrap: document.getElementById('onlyEmailWrap'),
    onlySalaryToggle: document.getElementById('onlySalaryToggle'),
    onlySalaryWrap: document.getElementById('onlySalaryWrap'),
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
    detailModal: document.getElementById('detailModal'),
    detailModalTitle: document.getElementById('detailModalTitle'),
    detailModalSub: document.getElementById('detailModalSub'),
    detailModalBody: document.getElementById('detailModalBody'),
    closeDetailModal: document.getElementById('closeDetailModal'),
    emailModal: document.getElementById('emailModal'),
    emailModalSub: document.getElementById('emailModalSub'),
    emailModalRecipientCard: document.getElementById('emailModalRecipientCard'),
    emailSubjectInput: document.getElementById('emailSubjectInput'),
    emailBodyTextarea: document.getElementById('emailBodyTextarea'),
    copyEmailFullBtn: document.getElementById('copyEmailFullBtn'),
    openMailtoBtn: document.getElementById('openMailtoBtn'),
    markAppliedFromModalBtn: document.getElementById('markAppliedFromModalBtn'),
    closeEmailModal: document.getElementById('closeEmailModal'),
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
    return Math.round(Number(num)).toLocaleString('ru-RU') + ' €';
  }

  function formatSalaryRange(v) {
    if (!v.salary1 && !v.salary2 && !v.salary3) return null;
    const vals = [v.salary1, v.salary2, v.salary3].filter(x => x && !isNaN(x));
    if (vals.length === 1) return `${formatMoney(vals[0])}/мес`;
    return `${formatMoney(vals[0])} – ${formatMoney(vals[vals.length - 1])}/мес`;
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

    if (diffDays <= 0) {
      return { text: `Сегодня (${dateStr})`, isFresh: true, rawDate: dateStr };
    }
    if (diffDays === 1) {
      return { text: `Вчера (${dateStr})`, isFresh: true, rawDate: dateStr };
    }
    if (diffDays <= 7) {
      return { text: `${dateStr} (${diffDays} дн. назад)`, isFresh: diffDays <= 3, rawDate: dateStr };
    }
    return { text: dateStr, isFresh: false, rawDate: dateStr };
  }

  function copyToClipboard(text, message) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(message || 'Скопировано!')).catch(() => fallbackCopy(text, message));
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
    showToast(message || 'Скопировано!');
  }

  let wasAutocomplete = null;
  let woAutocomplete = null;

  function initControls() {
    const frag = document.createDocumentFragment();
    window.POPULAR_PROFESSIONS.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip' + (item.query === state.was ? ' active' : '');
      btn.textContent = item.label;
      btn.dataset.query = item.query;
      btn.addEventListener('click', () => {
        state.was = item.query;
        el.wasInput.value = item.query;
        if (wasAutocomplete) wasAutocomplete.updateClearBtn();
        state.showingSavedOnly = false;
        state.page = 1;
        updateActiveProfessionChip();
        renderPortalsHub();
        runSearch();
      });
      frag.appendChild(btn);
    });
    el.professionChips.appendChild(frag);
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
      headerText: q => q.trim() ? 'Подходящие профессии (Аусбильдунг)' : 'Популярные профессии (можно писать по-русски или по-немецки)',
      getItems: q => S.filterProfessions(q),
      renderItem: (item, q) => `
        <div class="ac-item-text">
          <span class="ac-main">${S.highlightMatch(item.title, q)}</span>
          <span class="ac-sub">${S.highlightMatch(item.ru, q)}</span>
        </div>
        <span class="ac-tag">${S.escapeHtml(item.cat)}</span>
      `,
      onSelect: item => {
        el.wasInput.value = item.query;
        state.was = item.query;
        state.showingSavedOnly = false;
        state.page = 1;
        updateActiveProfessionChip();
        renderPortalsHub();
        runSearch();
      }
    });

    woAutocomplete = S.createAutocomplete({
      input: el.woInput,
      dropdown: el.woDropdown,
      clearBtn: el.woClearBtn,
      headerText: q => q.trim() ? 'Города и индексы Германии' : 'Крупные города Германии (или введите индекс PLZ)',
      getItems: q => S.filterCitiesLocal(q),
      fetchRemoteItems: async q => {
        if (/[а-яё]/i.test(q)) return [];
        let res;
        if (state.mode === 'live') {
          res = await fetch(apiUrl(`/api/suggest-city?q=${encodeURIComponent(q)}`));
        } else {
          const target = /^\d{2,5}$/.test(q)
            ? `https://openplzapi.org/de/Localities?postalCode=${encodeURIComponent('^' + q)}&page=1&pageSize=10`
            : `https://openplzapi.org/de/Localities?name=${encodeURIComponent('^' + q)}&page=1&pageSize=10`;
          res = await fetch(target, { headers: { 'Accept': 'application/json' } });
        }
        if (!res.ok) return [];
        const list = await res.json();
        if (!Array.isArray(list)) return [];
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
        } else {
          el.woInput.value = item.name;
          if (el.radiusSelect.value === '0') el.radiusSelect.value = '25';
        }
        state.wo = el.woInput.value;
        state.showingSavedOnly = false;
        state.page = 1;
        renderPortalsHub();
        runSearch();
      }
    });
  }

  function updateActiveProfessionChip() {
    const val = (el.wasInput.value || '').trim().toLowerCase();
    el.professionChips.querySelectorAll('.chip').forEach(btn => {
      btn.classList.toggle('active', (btn.dataset.query || '').toLowerCase() === val);
    });
  }

  function renderPortalsHub() {
    const was = (el.wasInput.value || '').trim();
    const wo = (el.woInput.value || '').trim();
    el.portalsGrid.innerHTML = window.AUSBILDUNG_PORTALS.map(p => {
      const href = p.buildUrl(was, wo);
      const modeBadge = p.mode === 'live'
        ? '<span class="portal-mode live">LIVE</span>'
        : p.mode === 'aggregated'
          ? '<span class="portal-mode">В ленте</span>'
          : '';
      return `
        <a class="portal-pill" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(p.note)}">
          <span class="portal-dot" style="background:${p.badgeColor}"></span>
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

  function setMode(mode) {
    state.mode = mode;
    if (mode === 'live') {
      el.modePill.className = 'status-pill live';
      el.modeText.textContent = 'Live API подключён';
      el.demoBanner.style.display = 'none';
    } else if (mode === 'static_web') {
      el.modePill.className = 'status-pill live';
      el.modeText.textContent = 'Онлайн';
      el.demoBanner.style.display = 'none';
    } else {
      el.modePill.className = 'status-pill demo';
      el.modeText.textContent = 'Офлайн-демо';
      el.demoBanner.style.display = 'flex';
    }
  }

  function normalizeBaJob(raw) {
    const loc = raw.stellenlokationen && raw.stellenlokationen[0] && raw.stellenlokationen[0].adresse
      ? raw.stellenlokationen[0].adresse
      : {};
    const source = window.AusbildungExtractor.detectSourcePortal(raw.externeURL, raw.allianzpartnerName);
    const refnr = raw.referenznummer || raw.refnr || '';
    const defaultUrl = refnr ? `https://www.arbeitsagentur.de/jobsuche/jobdetail/${encodeURIComponent(refnr)}` : 'https://www.arbeitsagentur.de/jobsuche/';
    const company = raw.firma || 'Компания не указана';
    const city = loc.ort || '';
    const plz = loc.plz || '';

    return {
      id: 'ba_' + refnr,
      origin: 'ba',
      refnr,
      title: raw.stellenangebotsTitel || raw.hauptberuf || 'Ausbildung',
      profession: raw.hauptberuf || '',
      company,
      city,
      plz,
      region: loc.region ? formatRegion(loc.region) : '',
      street: loc.strasse || null,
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
        recipient: `Отдел кадров — ${company}`,
        phone: null,
        deadline: null,
        germanLevel: null,
        schoolDegree: null,
        benefits: [],
        shortSummary: '',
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

    return {
      id: 'an_' + (raw.slug || Math.random().toString(36).slice(2)),
      origin: 'arbeitnow',
      refnr: raw.slug || '',
      title: raw.title || 'Ausbildung',
      profession: (raw.tags && raw.tags.join(', ')) || 'Ausbildung',
      company: raw.company_name || 'Компания',
      city: raw.location || 'Deutschland',
      plz: '',
      region: '',
      street: null,
      startDate: null,
      publishedDate: raw.created_at ? new Date(raw.created_at * 1000).toISOString().slice(0, 10) : '',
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
    state.was = (el.wasInput.value || '').trim();
    state.wo = (el.woInput.value || '').trim();
    state.radius = el.radiusSelect.value;
    state.isLoading = true;
    state.activeSource = 'all';
    renderPortalsHub();
    renderLoadingState();

    if (state.mode !== 'live') {
      const q = state.was.toLowerCase();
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
                if (q && !blob.includes(q)) return false;
                if (cityQ && !String(j.location || '').toLowerCase().includes(cityQ)) return false;
                return true;
              })
              .slice(0, 20)
              .map(normalizeArbeitnowJob);
          }
        } catch (e) {}
      }

      if (token !== state.searchToken) return;

      let fallbackItems = window.FALLBACK_VACANCIES.map(v => JSON.parse(JSON.stringify(v)));
      if (q) {
        const filtered = fallbackItems.filter(v =>
          `${v.title} ${v.profession} ${v.company} ${v.contact.shortSummary}`.toLowerCase().includes(q)
        );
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
      const baParams = new URLSearchParams({
        page: String(state.page),
        size: String(state.pageSize)
      });
      if (state.was) baParams.set('was', state.was);
      if (state.wo) {
        baParams.set('wo', state.wo);
        if (state.radius && state.radius !== '0') baParams.set('umkreis', state.radius);
      }

      const [baRes, anRes] = await Promise.all([
        fetch(apiUrl(`/api/search?${baParams.toString()}`)),
        state.page === 1 ? fetch(apiUrl('/api/arbeitnow')).catch(() => null) : Promise.resolve(null)
      ]);

      if (token !== state.searchToken) return;

      let combined = [];
      let totalCount = 0;

      if (baRes && baRes.ok) {
        const baData = await baRes.json();
        totalCount = baData.maxErgebnisse || (baData.ergebnisliste ? baData.ergebnisliste.length : 0);
        const list = baData.ergebnisliste || [];
        combined = combined.concat(list.map(normalizeBaJob));
      }

      if (anRes && anRes.ok) {
        try {
          const anData = await anRes.json();
          const rawList = anData.data || [];
          const qLower = state.was.toLowerCase();
          const cityLower = state.wo.toLowerCase();
          const matchedAn = rawList.filter(j => {
            const blob = `${j.title || ''} ${(j.tags || []).join(' ')} ${j.description || ''}`.toLowerCase();
            const isAusb = /(ausbildung|azubi|auszubildend|duales studium)/i.test(blob);
            if (!isAusb) return false;
            if (qLower && !blob.includes(qLower)) return false;
            if (cityLower && !(String(j.location || '').toLowerCase().includes(cityLower))) return false;
            return true;
          }).slice(0, 6);
          combined = combined.concat(matchedAn.map(normalizeArbeitnowJob));
          totalCount += matchedAn.length;
        } catch (e) {}
      }

      state.vacancies = combined;
      state.totalUpstream = totalCount;
      state.isLoading = false;
      renderAll();

      enrichVisibleVacancies(token);
    } catch (err) {
      if (token !== state.searchToken) return;
      state.isLoading = false;
      showToast('Не удалось загрузить данные с сервера. Проверьте подключение.');
      state.vacancies = [];
      renderAll();
    }
  }

  async function enrichVisibleVacancies(token) {
    const baJobs = state.vacancies.filter(v => v.origin === 'ba' && v.refnr && !v.detailsLoaded);
    if (baJobs.length === 0) return;

    state.enrichingCount = baJobs.length;
    updateEnrichBanner();

    const chunkSize = 10;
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
      el.enrichStatus.textContent = `⏳ Извлекаем почту и контакты (${state.enrichingCount})…`;
    } else {
      const list = getActiveDataset();
      const withEmail = list.filter(v => v.contact && v.contact.primaryEmail).length;
      if (list.length > 0) {
        el.enrichStatus.style.display = 'inline-flex';
        el.enrichStatus.textContent = `✉️ Прямой E-mail найден: ${withEmail} из ${list.length}`;
      } else {
        el.enrichStatus.style.display = 'none';
      }
    }
  }

  async function extractExternalEmail(vacancy) {
    if (!vacancy || !vacancy.externeUrl || state.mode !== 'live') {
      showToast('Доступно в живом режиме (через start.bat)');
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
          showToast(`Найден e-mail: ${data.emails[0]}`);
        } else {
          showToast('На странице сайта почта скрыта — отклик через форму портала');
        }
      }
    } catch (e) {
      showToast('Не удалось прочитать внешнюю страницу');
    } finally {
      vacancy.extractingExternal = false;
      updateEnrichBanner();
      renderCards();
    }
  }

  function getActiveDataset() {
    if (state.showingSavedOnly) {
      return Object.values(state.savedMap);
    }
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
    el.resultsCount.textContent = 'Ищем вакансии по всем базам…';
    el.enrichStatus.style.display = 'none';
    el.emptyState.style.display = 'none';
    el.paginationBar.style.display = 'none';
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
      `<button type="button" class="chip ${state.activeSource === 'all' ? 'active' : ''}" data-source="all">Все сайты (${base.length})</button>`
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
  }

  function renderCards() {
    const filtered = getFilteredVacancies();
    const base = getActiveDataset();

    if (state.showingSavedOnly) {
      el.resultsCount.textContent = `Мой список: ${filtered.length} из ${base.length} сохранённых`;
    } else if (state.totalUpstream > base.length) {
      el.resultsCount.textContent = `Показано ${filtered.length} из ${state.totalUpstream.toLocaleString('ru-RU')} найденных мест`;
    } else {
      el.resultsCount.textContent = `Найдено мест: ${filtered.length}`;
    }

    if (filtered.length === 0) {
      el.cardsGrid.innerHTML = '';
      el.emptyState.style.display = 'block';
      if (state.showingSavedOnly && base.length === 0) {
        el.emptyTitle.textContent = 'Ваш список пока пуст';
        el.emptyDesc.textContent = 'Нажмите ☆ на любой карточке, чтобы сохранить фирму и почту для отклика.';
      } else {
        el.emptyTitle.textContent = 'Нет вакансий по выбранным фильтрам';
        el.emptyDesc.textContent = 'Снимите фильтр «Только с E-mail» или измените запрос — также можно открыть запрос напрямую на 14 порталах выше.';
      }
      return;
    }

    el.emptyState.style.display = 'none';
    el.cardsGrid.innerHTML = filtered.map(renderCardHtml).join('');

    filtered.forEach(v => {
      const card = document.querySelector(`[data-card-id="${CSS.escape(v.id)}"]`);
      if (!card) return;

      const titleEl = card.querySelector('.card-title');
      if (titleEl) titleEl.addEventListener('click', () => openDetailModal(v));

      const detailBtn = card.querySelector('.js-detail-btn');
      if (detailBtn) detailBtn.addEventListener('click', () => openDetailModal(v));

      const saveBtn = card.querySelector('.js-save-btn');
      if (saveBtn) saveBtn.addEventListener('click', () => toggleSaved(v));

      const appliedBtn = card.querySelector('.js-applied-btn');
      if (appliedBtn) appliedBtn.addEventListener('click', () => toggleApplied(v));

      const copyBtn = card.querySelector('.js-copy-email');
      if (copyBtn) copyBtn.addEventListener('click', () => copyToClipboard(v.contact.primaryEmail, `E-mail скопирован: ${v.contact.primaryEmail}`));

      const writeBtn = card.querySelector('.js-write-email');
      if (writeBtn) writeBtn.addEventListener('click', () => openEmailModal(v));

      const extBtn = card.querySelector('.js-extract-ext');
      if (extBtn) extBtn.addEventListener('click', () => extractExternalEmail(v));
    });
  }

  function renderCardHtml(v) {
    const c = v.contact || {};
    const hasEmail = Boolean(c.primaryEmail);
    const isSaved = Boolean(state.savedMap[v.id]);
    const isApplied = Boolean(state.appliedMap[v.id]);
    const salaryText = formatSalaryRange(v);
    const startText = v.startDate ? window.AusbildungExtractor.formatDateDE(v.startDate) : null;
    const pubInfo = formatPublishedBadge(v.publishedDate);
    const locParts = [v.plz, v.city].filter(Boolean).join(' ');
    const fullCompanyLoc = [locParts, v.street].filter(Boolean).join(', ');

    let emailContentHtml = '';
    if (v.detailsLoading || (!v.detailsLoaded && v.origin === 'ba')) {
      emailContentHtml = `<span class="loading-shimmer"></span>`;
    } else if (hasEmail) {
      emailContentHtml = `
        <div class="email-line">
          <span class="email-pill">${escapeHtml(c.primaryEmail)}</span>
          <button type="button" class="btn btn-xs js-copy-email" title="Скопировать e-mail">📋 Копировать</button>
        </div>
      `;
    } else {
      const canProbeExternal = v.externeUrl && state.mode === 'live';
      emailContentHtml = `
        <div class="no-email-note">
          <span>Отклик через сайт фирмы</span>
          ${canProbeExternal ? `<button type="button" class="btn btn-xs js-extract-ext" ${v.extractingExternal ? 'disabled' : ''}>${v.extractingExternal ? '⏳ Ищем…' : '🔎 Найти e-mail на сайте'}</button>` : ''}
        </div>
      `;
    }

    const recipientHtml = (v.detailsLoading || (!v.detailsLoaded && v.origin === 'ba'))
      ? `<span class="loading-shimmer" style="width: 140px;"></span>`
      : escapeHtml(c.recipient || `Отдел кадров — ${v.company}`);

    const summaryText = c.shortSummary
      || `Дуальное обучение «${v.profession || v.title}» в ${v.company}${v.city ? ` (${v.city})` : ''}.`;

    return `
      <article class="card ${isApplied ? 'is-applied' : ''}" data-card-id="${escapeHtml(v.id)}">
        <div class="card-top">
          <div class="card-title-wrap">
            <div class="card-badges">
              <span class="source-badge">
                <span class="portal-dot" style="background:${v.source ? v.source.color : '#1D4ED8'}"></span>
                ${escapeHtml(v.source ? v.source.name : 'Arbeitsagentur')}
              </span>
              ${pubInfo ? `<span class="date-badge ${pubInfo.isFresh ? 'fresh' : ''}" title="Дата загрузки объявления">🕒 Загружено: ${escapeHtml(pubInfo.text)}</span>` : ''}
              ${startText ? `<span class="source-badge">📅 Старт: ${escapeHtml(startText)}</span>` : ''}
              ${isApplied ? `<span class="applied-badge">✓ Отправлено</span>` : ''}
            </div>
            <h3 class="card-title">${escapeHtml(v.title)}</h3>
          </div>
          <div class="card-actions-top">
            <button type="button" class="icon-btn js-save-btn ${isSaved ? 'saved' : ''}" title="${isSaved ? 'Убрать из списка' : 'Сохранить в мой список'}">${isSaved ? '★' : '☆'}</button>
            <button type="button" class="icon-btn js-applied-btn ${isApplied ? 'applied' : ''}" title="${isApplied ? 'Снять отметку «Отправлено»' : 'Отметить как «Отправлено»'}">✓</button>
          </div>
        </div>

        <div class="contact-box ${hasEmail ? 'has-email' : ''}">
          <div class="contact-row">
            <span class="contact-label">🏢 Фирма</span>
            <span class="contact-value">
              ${escapeHtml(v.company)}
              ${fullCompanyLoc ? `<span class="contact-sub"> · ${escapeHtml(fullCompanyLoc)}</span>` : ''}
            </span>
          </div>
          <div class="contact-row">
            <span class="contact-label">👤 Кому слать</span>
            <span class="contact-value">${recipientHtml}</span>
          </div>
          <div class="contact-row">
            <span class="contact-label">✉️ Почта</span>
            <div>${emailContentHtml}</div>
          </div>
          ${c.phone ? `
          <div class="contact-row">
            <span class="contact-label">📞 Телефон</span>
            <span class="contact-value" style="font-family:var(--font-mono); font-size:12.5px;">${escapeHtml(c.phone)}</span>
          </div>` : ''}
        </div>

        <p class="card-summary">${escapeHtml(summaryText)}</p>

        <div class="meta-pills">
          ${salaryText ? `<span class="meta-pill salary">💶 ${escapeHtml(salaryText)}</span>` : ''}
          ${c.germanLevel ? `<span class="meta-pill lang">🇩🇪 ${escapeHtml(c.germanLevel)}</span>` : ''}
          ${c.deadline ? `<span class="meta-pill deadline">⏰ До ${escapeHtml(c.deadline)}</span>` : ''}
          ${(c.benefits || []).slice(0, 3).map(b => `<span class="meta-pill">${escapeHtml(b)}</span>`).join('')}
        </div>

        <div class="card-footer">
          <div class="card-footer-left">
            ${hasEmail
              ? `<button type="button" class="btn btn-emerald btn-sm js-write-email">✉️ Написать Bewerbung</button>`
              : `<a class="btn btn-primary btn-sm" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">Откликнуться на сайте ↗</a>`
            }
          </div>
          <div class="card-footer-right">
            <button type="button" class="btn btn-sm js-detail-btn">Подробнее</button>
            <a class="btn btn-ghost btn-sm" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer" title="Открыть оригинал">Оригинал ↗</a>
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
    el.pageIndicator.textContent = `Страница ${state.page} из ${maxPages.toLocaleString('ru-RU')}`;
  }

  function toggleSaved(v) {
    if (state.savedMap[v.id]) {
      delete state.savedMap[v.id];
      showToast('Удалено из вашего списка');
    } else {
      state.savedMap[v.id] = JSON.parse(JSON.stringify(v));
      showToast('Сохранено в «Мой список»');
    }
    saveStorage(STORAGE_SAVED, state.savedMap);
    renderAll();
  }

  function toggleApplied(v) {
    if (state.appliedMap[v.id]) {
      delete state.appliedMap[v.id];
      showToast('Отметка «Отправлено» снята');
    } else {
      state.appliedMap[v.id] = new Date().toISOString().slice(0, 10);
      if (!state.savedMap[v.id]) {
        state.savedMap[v.id] = JSON.parse(JSON.stringify(v));
        saveStorage(STORAGE_SAVED, state.savedMap);
      }
      showToast('Отмечено как «Отправлено» ✓');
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
    el.detailModalSub.textContent = `${v.company} · ${[v.plz, v.city].filter(Boolean).join(' ')} · Источник: ${v.source ? v.source.name : 'Arbeitsagentur'}`;
    el.detailModal.classList.add('open');

    if (v.origin === 'ba' && !v.detailsLoaded && state.mode === 'live') {
      el.detailModalBody.innerHTML = '<div style="padding:18px; color: var(--ink-muted);">⏳ Загружаем полное описание и контакты…</div>';
      try {
        const res = await fetch(apiUrl(`/api/details?refnr=${encodeURIComponent(v.refnr)}`));
        if (res.ok) {
          const det = await res.json();
          v.contact = window.AusbildungExtractor.extractFromDetails(det, v);
          v.detailsLoaded = true;
          renderAll();
        }
      } catch (e) {}
    }

    const c = v.contact || {};
    const salaryLines = [
      v.salary1 ? `1-й год: ${formatMoney(v.salary1)}` : null,
      v.salary2 ? `2-й год: ${formatMoney(v.salary2)}` : null,
      v.salary3 ? `3-й год: ${formatMoney(v.salary3)}` : null
    ].filter(Boolean).join(' · ');

    el.detailModalBody.innerHTML = `
      <div class="contact-box ${c.primaryEmail ? 'has-email' : ''}">
        <div class="contact-row">
          <span class="contact-label">🏢 Фирма</span>
          <span class="contact-value">${escapeHtml(v.company)}</span>
        </div>
        <div class="contact-row">
          <span class="contact-label">📍 Адрес</span>
          <span class="contact-value">${escapeHtml([v.street, v.plz, v.city, v.region].filter(Boolean).join(', ') || 'Германия')}</span>
        </div>
        <div class="contact-row">
          <span class="contact-label">👤 Кому слать</span>
          <span class="contact-value">${escapeHtml(c.recipient || 'Отдел кадров')}</span>
        </div>
        <div class="contact-row">
          <span class="contact-label">✉️ Почта</span>
          <div class="email-line">
            ${c.emails && c.emails.length > 0
              ? c.emails.map(em => `<span class="email-pill">${escapeHtml(em)}</span>`).join('')
              : '<span style="color:var(--ink-secondary)">Подача через онлайн-форму сайта</span>'}
          </div>
        </div>
        ${c.phone ? `<div class="contact-row"><span class="contact-label">📞 Телефон</span><span class="contact-value">${escapeHtml(c.phone)}</span></div>` : ''}
        ${v.publishedDate ? `<div class="contact-row"><span class="contact-label">🕒 Загружено</span><span class="contact-value">${escapeHtml(formatPublishedBadge(v.publishedDate).text)}${v.updatedDate && v.updatedDate !== v.publishedDate ? ` (обновлено ${escapeHtml(window.AusbildungExtractor.formatDateDE(v.updatedDate))})` : ''}</span></div>` : ''}
        ${salaryLines ? `<div class="contact-row"><span class="contact-label">💶 Зарплата</span><span class="contact-value">${escapeHtml(salaryLines)}</span></div>` : ''}
        ${c.schoolDegree ? `<div class="contact-row"><span class="contact-label">🎓 Школа</span><span class="contact-value">${escapeHtml(c.schoolDegree)}</span></div>` : ''}
        ${c.germanLevel ? `<div class="contact-row"><span class="contact-label">🇩🇪 Язык</span><span class="contact-value">${escapeHtml(c.germanLevel)}</span></div>` : ''}
        ${c.deadline ? `<div class="contact-row"><span class="contact-label">⏰ Срок подачи</span><span class="contact-value">${escapeHtml(c.deadline)}</span></div>` : ''}
      </div>

      <div>
        <div class="modal-section-title">Краткая выжимка</div>
        <p style="margin:0; font-size:14px; color:var(--ink);">${escapeHtml(c.shortSummary || '—')}</p>
      </div>

      <div>
        <div class="modal-section-title">Полный текст объявления</div>
        <div class="full-desc">${escapeHtml(c.fullDescription || 'Полный текст доступен на странице оригинала.')}</div>
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
        ${c.primaryEmail ? `<button type="button" class="btn btn-emerald btn-sm" id="modalOpenBewerbung">✉️ Написать письмо (Bewerbung)</button>` : ''}
        <a class="btn btn-primary btn-sm" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">Открыть оригинал ↗</a>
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
        <span class="contact-label">🏢 Фирма</span>
        <span class="contact-value">${escapeHtml(v.company)}</span>
      </div>
      <div class="contact-row">
        <span class="contact-label">👤 Получатель</span>
        <span class="contact-value">${escapeHtml(c.recipient || 'Отдел кадров')}</span>
      </div>
      <div class="contact-row">
        <span class="contact-label">✉️ Почта</span>
        <div class="email-line">
          <span class="email-pill">${escapeHtml(tpl.to)}</span>
          <button type="button" class="btn btn-xs" id="modalCopyAddrBtn">📋 Копировать адрес</button>
        </div>
      </div>
    `;

    el.emailSubjectInput.value = tpl.subject;
    el.emailBodyTextarea.value = tpl.body;
    updateMailtoHref();

    const copyAddr = document.getElementById('modalCopyAddrBtn');
    if (copyAddr) {
      copyAddr.addEventListener('click', () => copyToClipboard(tpl.to, `E-mail скопирован: ${tpl.to}`));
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

  function exportCsv() {
    const list = getFilteredVacancies();
    if (list.length === 0) {
      showToast('Нет вакансий для экспорта');
      return;
    }
    const headers = ['Профессия', 'Фирма', 'Город', 'Кому отправлять', 'E-mail', 'Телефон', 'Зарплата', 'Старт', 'Дата загрузки', 'Краткое описание', 'Источник', 'Ссылка', 'Статус'];
    const rows = list.map(v => {
      const c = v.contact || {};
      return [
        v.title,
        v.company,
        [v.plz, v.city].filter(Boolean).join(' '),
        c.recipient || '',
        c.primaryEmail || '',
        c.phone || '',
        formatSalaryRange(v) || '',
        v.startDate ? window.AusbildungExtractor.formatDateDE(v.startDate) : '',
        v.publishedDate ? window.AusbildungExtractor.formatDateDE(v.publishedDate) : '',
        c.shortSummary || '',
        v.source ? v.source.name : '',
        v.url || '',
        state.appliedMap[v.id] ? `Отправлено (${state.appliedMap[v.id]})` : (state.savedMap[v.id] ? 'Сохранено' : '')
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
    showToast(`Скачан CSV (${list.length} контактов)`);
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    if (el.themeToggleBtn) {
      el.themeToggleBtn.textContent = isDark ? '☀️ Светлая' : '🌙 Тёмная';
    }
    if (el.themeColorMeta) {
      el.themeColorMeta.setAttribute('content', isDark ? '#0B0E14' : '#1D4ED8');
    }
    try { localStorage.setItem(STORAGE_THEME, isDark ? 'dark' : 'light'); } catch (e) {}
  }

  function initTheme() {
    let saved = 'light';
    try { saved = localStorage.getItem(STORAGE_THEME) || 'light'; } catch (e) {}
    applyTheme(saved === 'dark' ? 'dark' : 'light');
  }

  function bindEvents() {
    if (el.themeToggleBtn) {
      el.themeToggleBtn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        applyTheme(isDark ? 'light' : 'dark');
      });
    }
    el.searchForm.addEventListener('submit', e => {
      e.preventDefault();
      state.showingSavedOnly = false;
      state.page = 1;
      updateActiveProfessionChip();
      runSearch();
    });

    el.wasInput.addEventListener('input', () => {
      updateActiveProfessionChip();
      renderPortalsHub();
    });
    el.woInput.addEventListener('input', renderPortalsHub);

    el.onlyEmailToggle.addEventListener('change', () => {
      state.onlyEmail = el.onlyEmailToggle.checked;
      el.onlyEmailWrap.classList.toggle('checked', state.onlyEmail);
      renderCards();
    });

    el.onlySalaryToggle.addEventListener('change', () => {
      state.onlySalary = el.onlySalaryToggle.checked;
      el.onlySalaryWrap.classList.toggle('checked', state.onlySalary);
      renderCards();
    });

    el.sortSelect.addEventListener('change', () => {
      state.sortBy = el.sortSelect.value;
      renderCards();
    });

    el.savedViewBtn.addEventListener('click', () => {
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
      el.onlyEmailToggle.checked = false;
      el.onlySalaryToggle.checked = false;
      el.onlyEmailWrap.classList.remove('checked');
      el.onlySalaryWrap.classList.remove('checked');
      renderAll();
    });

    el.retryLiveBtn.addEventListener('click', async () => {
      await detectBackendMode();
      if (state.mode === 'live') {
        showToast('Живой сервер подключён!');
        runSearch();
      } else {
        showToast('Локальный сервер не найден — запустите start.bat');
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

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        el.detailModal.classList.remove('open');
        el.emailModal.classList.remove('open');
      }
    });

    el.emailSubjectInput.addEventListener('input', updateMailtoHref);
    el.emailBodyTextarea.addEventListener('input', updateMailtoHref);

    el.copyEmailFullBtn.addEventListener('click', () => {
      const full = `Betreff: ${el.emailSubjectInput.value}\n\n${el.emailBodyTextarea.value}`;
      copyToClipboard(full, 'Тема и текст письма скопированы!');
    });

    el.markAppliedFromModalBtn.addEventListener('click', () => {
      if (state.currentEmailVacancy) {
        if (!state.appliedMap[state.currentEmailVacancy.id]) {
          toggleApplied(state.currentEmailVacancy);
        }
        el.emailModal.classList.remove('open');
      }
    });
  }

  async function boot() {
    initTheme();
    initControls();
    bindEvents();
    renderPortalsHub();
    await detectBackendMode();
    runSearch();
  }

  boot();
})();
