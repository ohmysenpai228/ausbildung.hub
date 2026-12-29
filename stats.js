(function () {
  let cachedStats = null;
  let cachedKey = '';
  let scopeView = 'germany';

  const COMPETITION_SECTORS = [
    { key: 'pflege', query: 'Pflegefachmann', fieldMatch: /Pflege|Gesundheit|Arzt|Altenpflege/i, competition: 22, level: 'low', label: { ru: 'Медицина и уход (Pflege)', uk: 'Медицина та догляд (Pflege)', de: 'Pflege & Gesundheit', en: 'Nursing & Healthcare' } },
    { key: 'gastro', query: 'Hotelfachmann', fieldMatch: /Hotel|Gastronomie|Koch|Speisen/i, competition: 28, level: 'low', label: { ru: 'Отели и гастрономия', uk: 'Готелі та гастрономія', de: 'Hotel & Gastronomie', en: 'Hotel & Gastronomy' } },
    { key: 'handwerk', query: 'Elektroniker', fieldMatch: /Energie|Elektro|Sanitär|Bau|Metall|Aus- und Trockenbau/i, competition: 34, level: 'low', label: { ru: 'Электрика, сантехника, ремесло', uk: 'Електрика, сантехніка, ремесло', de: 'Handwerk & Elektrotechnik', en: 'Crafts & Electrical' } },
    { key: 'logistik', query: 'Fachkraft Lagerlogistik', fieldMatch: /Lager|Logistik|Transport|Fahrzeugführung/i, competition: 45, level: 'mid', label: { ru: 'Склад и логистика', uk: 'Склад і логістика', de: 'Lager & Logistik', en: 'Warehouse & Logistics' } },
    { key: 'handel', query: 'Kaufmann im Einzelhandel', fieldMatch: /Verkauf|Handel|Einzelhandel/i, competition: 52, level: 'mid', label: { ru: 'Торговля и продажи', uk: 'Торгівля та продажі', de: 'Handel & Verkauf', en: 'Retail & Sales' } },
    { key: 'auto', query: 'Kfz-Mechatroniker', fieldMatch: /Fahrzeug/i, competition: 64, level: 'mid', label: { ru: 'Автомеханика (Kfz)', uk: 'Автомеханіка (Kfz)', de: 'Kfz & Fahrzeugtechnik', en: 'Automotive (Kfz)' } },
    { key: 'buero', query: 'Kaufmann Büromanagement', fieldMatch: /Büro|Sekretariat|Verwaltung|Bank/i, competition: 76, level: 'high', label: { ru: 'Офис, бюро, финансы', uk: 'Офіс, бюро, фінанси', de: 'Büro & Finanzen', en: 'Office & Finance' } },
    { key: 'it', query: 'Fachinformatiker', fieldMatch: /Informatik|Software|IT/i, competition: 88, level: 'high', label: { ru: 'IT и программирование', uk: 'IT та програмування', de: 'IT & Informatik', en: 'IT & Software' } }
  ];

  const FALLBACK_STATS = {
    ok: true,
    germany: {
      total: 196100,
      last1d: 1270,
      last7d: 4480,
      top: [
        { name: 'Verkauf / Einzelhandel', count: 18420 },
        { name: 'Energietechnik & Elektro', count: 7603 },
        { name: 'Fahrzeugtechnik (Kfz)', count: 6152 },
        { name: 'Büro und Sekretariat', count: 5356 },
        { name: 'Arzt- und Praxishilfe', count: 5072 },
        { name: 'Lagerwirtschaft & Logistik', count: 4890 },
        { name: 'Gesundheits- und Krankenpflege', count: 4610 },
        { name: 'Hotel & Gastronomie', count: 4230 },
        { name: 'Informatik & IT', count: 3840 },
        { name: 'Sanitär-, Heizungs- und Klimatechnik', count: 3490 }
      ],
      least: [
        { name: 'Bühnen- und Kostümbildnerei', count: 5 },
        { name: 'Fischwirtschaft', count: 14 },
        { name: 'Bauplanung / Architektur', count: 20 },
        { name: 'Bestattungswesen', count: 24 },
        { name: 'Berg- und Sprengtechnik', count: 34 },
        { name: 'Schiffsverkehr', count: 51 }
      ],
      latest: []
    },
    city: null
  };

  function t(key, vars) {
    return window.AusbildungI18n ? window.AusbildungI18n.t(key, vars) : key;
  }

  function fmt(n) {
    return window.AusbildungI18n ? window.AusbildungI18n.formatNumber(n) : String(n);
  }

  function getLang() {
    return window.AusbildungI18n ? window.AusbildungI18n.getLang() : 'ru';
  }

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  async function loadAndRender(container, opts) {
    const { wo, woLabel, radius, mode, apiUrl, onQuickSearch } = opts;
    const key = `${mode}|${wo || ''}|${radius || '25'}`;

    if (cachedStats && cachedKey === key) {
      renderView(container, cachedStats, onQuickSearch);
      return;
    }

    container.innerHTML = `
      <div class="stats-loading panel-card">
        <div class="loading-shimmer" style="width:260px;height:22px;margin-bottom:14px;"></div>
        <div class="stats-kpi-grid">
          <div class="kpi-card"><div class="loading-shimmer" style="width:70%;height:30px;"></div></div>
          <div class="kpi-card"><div class="loading-shimmer" style="width:70%;height:30px;"></div></div>
          <div class="kpi-card"><div class="loading-shimmer" style="width:70%;height:30px;"></div></div>
          <div class="kpi-card"><div class="loading-shimmer" style="width:70%;height:30px;"></div></div>
        </div>
      </div>
    `;

    let data = FALLBACK_STATS;
    if (mode === 'live') {
      try {
        const qs = new URLSearchParams();
        if (wo) {
          qs.set('wo', wo);
          if (radius && radius !== '0') qs.set('umkreis', radius);
        }
        const res = await fetch(apiUrl(`/api/stats?${qs.toString()}`));
        if (res.ok) {
          const json = await res.json();
          if (json && json.ok && json.germany) {
            if (json.city && woLabel) json.city.name = woLabel;
            data = json;
          }
        }
      } catch (e) {}
    }

    cachedStats = data;
    cachedKey = key;
    if (data.city && data.city.total > 0) scopeView = 'city';
    else scopeView = 'germany';

    renderView(container, data, onQuickSearch);
  }

  function renderView(container, data, onQuickSearch) {
    const lang = getLang();
    const hasCity = Boolean(data.city && data.city.total > 0);
    if (!hasCity) scopeView = 'germany';

    const active = scopeView === 'city' && hasCity ? data.city : data.germany;
    const de = data.germany;

    const topDe = (de.top && de.top[0]) || { name: '—', count: 0 };
    const leastDe = (de.least && de.least[0]) || { name: '—', count: 0 };
    const topActive = (active.top && active.top[0]) || topDe;
    const leastActive = (active.least && active.least[0]) || leastDe;

    const topList = (active.top || []).slice(0, 10);
    const maxTop = topList.length > 0 ? Math.max(...topList.map(x => x.count), 1) : 1;

    const leastList = (active.least || []).slice(0, 6);
    const latestList = (active.latest && active.latest.length > 0 ? active.latest : de.latest) || [];

    const avgPerDay7 = de.last7d ? Math.round(de.last7d / 7) : 0;
    const dailyPct = de.total ? ((de.last1d / de.total) * 100).toFixed(2) : '0';

    const trendBars = [
      { label: t('stTrend24h'), val: de.last1d || 0, color: '#F472B6' },
      { label: t('stTrendAvgDay'), val: avgPerDay7, color: '#C084FC' },
      { label: t('stTrend7d'), val: de.last7d || 0, color: '#818CF8' }
    ];
    const maxTrend = Math.max(...trendBars.map(b => b.val), 1);

    container.innerHTML = `
      <div class="stats-wrap">
        <div class="stats-header-bar">
          <div>
            <h2 class="stats-title">${esc(t('stTitle'))}</h2>
            <p class="stats-sub">${esc(hasCity ? t('stSubWithCity', { city: data.city.name }) : t('stSubGermany'))}</p>
          </div>
          <div class="stats-scope-switch">
            ${hasCity ? `<button type="button" class="chip ${scopeView === 'city' ? 'active' : ''}" data-scope="city">📍 ${esc(data.city.name)}</button>` : ''}
            <button type="button" class="chip ${scopeView === 'germany' ? 'active' : ''}" data-scope="germany">🇩🇪 ${esc(t('stScopeGermany'))}</button>
          </div>
        </div>

        <div class="stats-kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">${esc(scopeView === 'city' ? t('stKpiCityTotal', { city: data.city.name }) : t('stKpiDeTotal'))}</div>
            <div class="kpi-value">${esc(fmt(active.total))}</div>
            <div class="kpi-sub">${hasCity && scopeView === 'city' ? `${esc(t('stScopeGermany'))}: ${esc(fmt(de.total))}` : esc(t('stKpiActiveNote'))}</div>
          </div>

          <div class="kpi-card kpi-pink">
            <div class="kpi-label">${esc(t('stKpiLast24h'))}</div>
            <div class="kpi-value">+${esc(fmt(active.last1d))}</div>
            <div class="kpi-sub">${esc(t('stKpiLast7d', { n: fmt(de.last7d), pct: dailyPct }))}</div>
          </div>

          <div class="kpi-card kpi-emerald">
            <div class="kpi-label">${esc(t('stKpiMostPop'))}</div>
            <div class="kpi-value kpi-value-sm">${esc(topActive.name)}</div>
            <div class="kpi-sub">${esc(fmt(topActive.count))} ${esc(t('stOpeningsWord'))}${hasCity && scopeView === 'city' ? ` · 🇩🇪 ${esc(topDe.name)}` : ''}</div>
          </div>

          <div class="kpi-card kpi-amber">
            <div class="kpi-label">${esc(t('stKpiLeastPop'))}</div>
            <div class="kpi-value kpi-value-sm">${esc(leastActive.name)}</div>
            <div class="kpi-sub">${esc(fmt(leastActive.count))} ${esc(t('stOpeningsWord'))}${hasCity && scopeView === 'city' ? ` · 🇩🇪 ${esc(leastDe.name)}` : ''}</div>
          </div>
        </div>

        <div class="stats-charts-grid">
          <div class="panel-card chart-card">
            <div class="chart-head">
              <h3>${esc(t('stChartTopTitle'))}</h3>
              <span class="chart-hint">${esc(t('stChartClickHint'))}</span>
            </div>
            <div class="hbar-chart">
              ${topList.map((item, idx) => {
                const pct = Math.max(6, Math.round((item.count / maxTop) * 100));
                return `
                  <button type="button" class="hbar-row" data-search-field="${esc(item.name.split(',')[0].split('/')[0].trim())}" style="animation-delay:${idx * 35}ms">
                    <div class="hbar-meta">
                      <span class="hbar-name">${idx + 1}. ${esc(item.name)}</span>
                      <span class="hbar-val">${esc(fmt(item.count))}</span>
                    </div>
                    <div class="hbar-track">
                      <div class="hbar-fill" style="width:${pct}%"></div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="stats-right-col">
            <div class="panel-card chart-card">
              <div class="chart-head">
                <h3>${esc(t('stChartCompTitle'))}</h3>
                <span class="chart-hint">${esc(t('stChartCompHint'))}</span>
              </div>
              <div class="comp-list">
                ${COMPETITION_SECTORS.map((sec, idx) => {
                  const lvlText = sec.level === 'low' ? t('stCompLow') : (sec.level === 'mid' ? t('stCompMid') : t('stCompHigh'));
                  return `
                    <button type="button" class="comp-row" data-search-field="${esc(sec.query)}" style="animation-delay:${idx * 30}ms">
                      <div class="comp-top">
                        <span class="comp-name">${esc(sec.label[lang] || sec.label.ru)}</span>
                        <span class="comp-badge ${sec.level}">${esc(lvlText)} (${sec.competition}%)</span>
                      </div>
                      <div class="hbar-track">
                        <div class="comp-fill ${sec.level}" style="width:${sec.competition}%"></div>
                      </div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="panel-card chart-card">
              <div class="chart-head">
                <h3>${esc(t('stChartDailyTitle'))}</h3>
              </div>
              <div class="vbar-chart">
                ${trendBars.map(b => {
                  const hPct = Math.max(14, Math.round((b.val / maxTrend) * 100));
                  return `
                    <div class="vbar-col">
                      <div class="vbar-num">${esc(fmt(b.val))}</div>
                      <div class="vbar-track">
                        <div class="vbar-fill" style="height:${hPct}%; background:${b.color}"></div>
                      </div>
                      <div class="vbar-lbl">${esc(b.label)}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="stats-bottom-grid">
          <div class="panel-card chart-card">
            <div class="chart-head">
              <h3>${esc(t('stChartLeastTitle'))}</h3>
              <span class="chart-hint">${esc(t('stChartLeastHint'))}</span>
            </div>
            <div class="least-grid">
              ${leastList.map(item => `
                <button type="button" class="least-pill" data-search-field="${esc(item.name.split(',')[0].split('/')[0].trim())}">
                  <span class="least-name">${esc(item.name)}</span>
                  <span class="least-count">${esc(fmt(item.count))}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="panel-card chart-card">
            <div class="chart-head">
              <h3>${esc(t('stLatestTitle'))}</h3>
              <span class="chart-hint">${esc(t('stLatestHint'))}</span>
            </div>
            <div class="latest-list">
              ${latestList.length > 0 ? latestList.map(j => `
                <a class="latest-item" href="${esc(j.url || '#')}" target="_blank" rel="noopener noreferrer">
                  <div class="latest-main">
                    <div class="latest-title">${esc(j.title)}</div>
                    <div class="latest-sub">${esc(j.company)}${j.city ? ` · ${esc(j.city)}` : ''}</div>
                  </div>
                  <span class="date-badge fresh">🕒 ${esc(j.publishedDate ? window.AusbildungExtractor.formatDateDE(j.publishedDate) : t('today'))}</span>
                </a>
              `).join('') : `<div style="color:var(--ink-muted);font-size:13.5px;">${esc(t('stLatestEmpty'))}</div>`}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-scope]').forEach(btn => {
      btn.addEventListener('click', () => {
        scopeView = btn.dataset.scope;
        renderView(container, data, onQuickSearch);
      });
    });

    container.querySelectorAll('[data-search-field]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.searchField;
        if (q && onQuickSearch) onQuickSearch(q);
      });
    });
  }

  function invalidate() {
    cachedStats = null;
    cachedKey = '';
  }

  window.AusbildungStats = { loadAndRender, invalidate };
})();
