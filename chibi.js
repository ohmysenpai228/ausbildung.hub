(function () {
  const STORAGE_SETTINGS = 'ausbildunghub_settings_v1';

  const DEFAULT_SETTINGS = {
    chibiEnabled: true,
    chibiOutdated: true,
    chibiEmail: true,
    chibiSalary: true,
    confettiEnabled: true,
    heroMascotAnimated: true,
    rememberSearch: true
  };

  function loadSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_SETTINGS) || 'null');
      return Object.assign({}, DEFAULT_SETTINGS, raw || {});
    } catch (e) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  let settings = loadSettings();
  const listeners = new Set();

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
    } catch (e) {}
    listeners.forEach(fn => {
      try { fn(settings); } catch (e) {}
    });
  }

  function getSettings() {
    return Object.assign({}, settings);
  }

  function updateSetting(key, val) {
    settings[key] = val;
    saveSettings();
    if (!settings.chibiEnabled) hideActorImmediately();
  }

  function onSettingsChange(fn) {
    listeners.add(fn);
  }

  // --- Chibi Companion DOM & Physics ---
  let actorEl = null;
  let speechEl = null;
  let fxLayer = null;
  let hideTimer = null;
  let lastGlobalTime = 0;
  const cardCooldowns = new WeakMap();

  function ensureStage() {
    if (!fxLayer) {
      fxLayer = document.createElement('div');
      fxLayer.id = 'chibiFxLayer';
      fxLayer.className = 'chibi-fx-layer';
      fxLayer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(fxLayer);
    }
    if (!actorEl) {
      actorEl = document.createElement('div');
      actorEl.id = 'chibiActor';
      actorEl.className = 'chibi-actor';
      actorEl.setAttribute('aria-hidden', 'true');
      actorEl.innerHTML = `
        <div class="chibi-speech" id="chibiSpeech"></div>
        <img class="chibi-img" src="chibi-mascot.png" alt="" />
      `;
      document.body.appendChild(actorEl);
      speechEl = actorEl.querySelector('#chibiSpeech');
    }
  }

  function hideActorImmediately() {
    clearTimeout(hideTimer);
    if (actorEl) {
      actorEl.classList.remove('visible', 'mood-warn', 'mood-mail', 'mood-money');
    }
    if (fxLayer) {
      fxLayer.innerHTML = '';
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function positionActorNearRect(rect) {
    const size = 96;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Position chibi peeking at top-right edge of the card (clamped cleanly inside viewport)
    let x = rect.right - size * 0.72;
    let y = rect.top - size * 0.42;

    if (x + size > vw - 10) x = vw - size - 10;
    if (x < 10) x = 10;
    if (y < 74) y = Math.min(rect.top + 8, vh - size - 12);
    if (y + size > vh - 12) y = vh - size - 12;

    actorEl.style.left = `${Math.round(x)}px`;
    actorEl.style.top = `${Math.round(y)}px`;
    return { originX: x + size * 0.35, originY: y + size * 0.48 };
  }

  function spawnProjectile(html, startX, startY, dx, dy, rotEnd, durationMs, delayMs, extraClass) {
    const node = document.createElement('div');
    node.className = `chibi-proj ${extraClass || ''}`;
    node.innerHTML = html;
    node.style.left = `${Math.round(startX)}px`;
    node.style.top = `${Math.round(startY)}px`;
    node.style.setProperty('--dx', `${Math.round(dx)}px`);
    node.style.setProperty('--dy', `${Math.round(dy)}px`);
    node.style.setProperty('--rot', `${rotEnd}deg`);
    node.style.animationDuration = `${durationMs}ms`;
    node.style.animationDelay = `${delayMs}ms`;
    fxLayer.appendChild(node);

    setTimeout(() => {
      if (node.parentNode) node.parentNode.removeChild(node);
    }, durationMs + delayMs + 80);
  }

  const PLANE_SVG = `<svg viewBox="0 0 28 28" width="24" height="24" fill="none"><path d="M25.5 3.2L2.8 11.7c-.9.35-.86 1.63.06 1.92l6.1 1.92 2.4 6.5c.32.86 1.48.98 1.96.2l3.1-5.02 5.45 3.4c.72.45 1.66.04 1.84-.79L26.8 4.45c.17-.82-.57-1.52-1.3-1.25z" fill="#C084FC" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.1 15.4L24.5 4.8" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/></svg>`;

  function throwExclamations(ox, oy, rect) {
    const symbols = ['❗', '!', '⚠️', '❗', '!', '❗'];
    const targetSpreadW = Math.min(rect.width * 0.72, 300);
    symbols.forEach((sym, i) => {
      const dx = -(45 + Math.random() * targetSpreadW);
      const dy = 28 + Math.random() * Math.min(rect.height * 0.55, 130);
      const rot = (Math.random() - 0.5) * 55;
      spawnProjectile(`<span class="proj-bang">${sym}</span>`, ox, oy, dx, dy, rot, 820 + i * 75, i * 85, 'proj-arc');
    });
  }

  function launchAirplanes(ox, oy, rect) {
    const count = 3;
    for (let i = 0; i < count; i++) {
      const dx = -(130 + i * 55 + Math.random() * Math.min(rect.width * 0.38, 160));
      const dy = -(28 + i * 18) + (Math.random() * 24 - 12);
      spawnProjectile(PLANE_SVG, ox, oy, dx, dy, -22 - i * 6, 1080 + i * 110, i * 150, 'proj-plane');
    }
  }

  function tossMoney(ox, oy, rect, isHigh) {
    const items = isHigh ? ['💶', '💸', '💶', '🪙', '💸', '💶', '✨'] : ['💶', '💸', '🪙', '💶', '💸'];
    const spreadW = Math.min(rect.width * 0.65, 260);
    items.forEach((sym, i) => {
      const dx = -(35 + Math.random() * spreadW);
      const dy = 45 + Math.random() * Math.min(rect.height * 0.5, 120);
      const rot = (Math.random() - 0.5) * 160;
      spawnProjectile(`<span class="proj-money">${sym}</span>`, ox, oy, dx, dy, rot, 1050 + i * 85, i * 95, 'proj-fall');
    });
  }

  function triggerReaction(type, rect, opts) {
    if (!settings.chibiEnabled || prefersReducedMotion()) return;
    ensureStage();
    const { originX, originY } = positionActorNearRect(rect);

    actorEl.classList.remove('mood-warn', 'mood-mail', 'mood-money', 'visible');
    void actorEl.offsetWidth;

    if (type === 'outdated') {
      speechEl.textContent = '⚠️ !';
      actorEl.classList.add('visible', 'mood-warn');
      throwExclamations(originX, originY, rect);
    } else if (type === 'email_money') {
      speechEl.textContent = opts && opts.isHighSalary ? '✈️ 💸!' : '✈️ 💶';
      actorEl.classList.add('visible', 'mood-mail');
      launchAirplanes(originX, originY, rect);
      tossMoney(originX, originY, rect, opts && opts.isHighSalary);
    } else if (type === 'email') {
      speechEl.textContent = '✉️ ✈️';
      actorEl.classList.add('visible', 'mood-mail');
      launchAirplanes(originX, originY, rect);
    } else if (type === 'money') {
      speechEl.textContent = opts && opts.isHighSalary ? '💸 TOP!' : '💶 ✨';
      actorEl.classList.add('visible', 'mood-money');
      tossMoney(originX, originY, rect, opts && opts.isHighSalary);
    }

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (actorEl) actorEl.classList.remove('visible');
    }, 2050);
  }

  function reactToCard(cardEl, vacancy, force) {
    if (!settings.chibiEnabled || !cardEl || !vacancy) return;
    const now = Date.now();
    if (!force) {
      if (now - lastGlobalTime < 650) return;
      const lastCard = cardCooldowns.get(cardEl) || 0;
      if (now - lastCard < 3800) return;
    }

    const rect = cardEl.getBoundingClientRect();
    if (rect.bottom < 70 || rect.top > window.innerHeight - 30) return;

    const validity = window.AusbildungExtractor ? window.AusbildungExtractor.checkVacancyValidity(vacancy) : { isSuspicious: false };
    const hasEmail = Boolean(vacancy.contact && vacancy.contact.primaryEmail);
    const hasSalary = Boolean(vacancy.salary1 || vacancy.salary2 || vacancy.salary3);
    const isHighSalary = Number(vacancy.salary1 || 0) >= 1250;

    let chosenType = null;
    if (validity.isSuspicious && settings.chibiOutdated) {
      chosenType = 'outdated';
    } else if (hasEmail && settings.chibiEmail && hasSalary && settings.chibiSalary) {
      chosenType = 'email_money';
    } else if (hasEmail && settings.chibiEmail) {
      chosenType = 'email';
    } else if (hasSalary && settings.chibiSalary) {
      chosenType = 'money';
    }

    if (!chosenType) return;
    lastGlobalTime = now;
    cardCooldowns.set(cardEl, now);
    triggerReaction(chosenType, rect, { isHighSalary });
  }

  function demoReaction(type, anchorEl) {
    const rect = anchorEl && anchorEl.getBoundingClientRect
      ? anchorEl.getBoundingClientRect()
      : { left: window.innerWidth * 0.3, right: window.innerWidth * 0.7, top: 240, width: 320, height: 150 };
    if (!settings.chibiEnabled) {
      updateSetting('chibiEnabled', true);
    }
    triggerReaction(type, rect, { isHighSalary: type === 'money' });
  }

  // --- Settings Tab Renderer ---
  function t(key, vars) {
    return window.AusbildungI18n ? window.AusbildungI18n.t(key, vars) : key;
  }

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderSettingsTab(container, callbacks) {
    if (!container) return;
    const s = getSettings();
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const curLang = window.AusbildungI18n ? window.AusbildungI18n.getLang() : 'ru';

    container.innerHTML = `
      <div class="settings-wrap">
        <div class="tests-header-row">
          <div>
            <h2 class="stats-title">${esc(t('setTitle'))}</h2>
            <p class="stats-sub">${esc(t('setSub'))}</p>
          </div>
        </div>

        <div class="settings-grid">
          <div class="panel-card settings-card">
            <div class="settings-card-head">
              <img class="settings-chibi-preview" src="chibi-mascot.png" alt="Chibi mascot" />
              <div>
                <h3 class="section-h3" style="margin:0 0 4px;">${esc(t('setChibiTitle'))}</h3>
                <p style="margin:0;font-size:13px;color:var(--ink-secondary);">${esc(t('setChibiDesc'))}</p>
              </div>
            </div>

            <div class="setting-list">
              <label class="setting-row">
                <div>
                  <div class="setting-name">${esc(t('setChibiMaster'))}</div>
                  <div class="setting-hint">${esc(t('setChibiMasterHint'))}</div>
                </div>
                <input type="checkbox" class="switch-input" data-set-key="chibiEnabled" ${s.chibiEnabled ? 'checked' : ''} />
              </label>

              <label class="setting-row ${!s.chibiEnabled ? 'disabled' : ''}">
                <div>
                  <div class="setting-name">❗ ${esc(t('setChibiOutdated'))}</div>
                  <div class="setting-hint">${esc(t('setChibiOutdatedHint'))}</div>
                </div>
                <input type="checkbox" class="switch-input" data-set-key="chibiOutdated" ${s.chibiOutdated ? 'checked' : ''} ${!s.chibiEnabled ? 'disabled' : ''} />
              </label>

              <label class="setting-row ${!s.chibiEnabled ? 'disabled' : ''}">
                <div>
                  <div class="setting-name">✈️ ${esc(t('setChibiEmail'))}</div>
                  <div class="setting-hint">${esc(t('setChibiEmailHint'))}</div>
                </div>
                <input type="checkbox" class="switch-input" data-set-key="chibiEmail" ${s.chibiEmail ? 'checked' : ''} ${!s.chibiEnabled ? 'disabled' : ''} />
              </label>

              <label class="setting-row ${!s.chibiEnabled ? 'disabled' : ''}">
                <div>
                  <div class="setting-name">💶 ${esc(t('setChibiSalary'))}</div>
                  <div class="setting-hint">${esc(t('setChibiSalaryHint'))}</div>
                </div>
                <input type="checkbox" class="switch-input" data-set-key="chibiSalary" ${s.chibiSalary ? 'checked' : ''} ${!s.chibiEnabled ? 'disabled' : ''} />
              </label>
            </div>

            <div class="chibi-demo-box" id="chibiDemoStage">
              <span class="setting-hint" style="font-weight:700;">${esc(t('setChibiTestLabel'))}</span>
              <div class="chibi-demo-btns">
                <button type="button" class="btn btn-xs" data-chibi-demo="outdated">❗ ${esc(t('setDemoOutdated'))}</button>
                <button type="button" class="btn btn-xs" data-chibi-demo="email">✈️ ${esc(t('setDemoEmail'))}</button>
                <button type="button" class="btn btn-xs" data-chibi-demo="money">💶 ${esc(t('setDemoMoney'))}</button>
              </div>
            </div>
          </div>

          <div class="settings-right-col">
            <div class="panel-card settings-card">
              <h3 class="section-h3">${esc(t('setAnimTitle'))}</h3>
              <div class="setting-list">
                <label class="setting-row">
                  <div>
                    <div class="setting-name">🎉 ${esc(t('setConfetti'))}</div>
                    <div class="setting-hint">${esc(t('setConfettiHint'))}</div>
                  </div>
                  <input type="checkbox" class="switch-input" data-set-key="confettiEnabled" ${s.confettiEnabled ? 'checked' : ''} />
                </label>

                <label class="setting-row">
                  <div>
                    <div class="setting-name">✨ ${esc(t('setHeroAnim'))}</div>
                    <div class="setting-hint">${esc(t('setHeroAnimHint'))}</div>
                  </div>
                  <input type="checkbox" class="switch-input" data-set-key="heroMascotAnimated" ${s.heroMascotAnimated ? 'checked' : ''} />
                </label>

                <label class="setting-row">
                  <div>
                    <div class="setting-name">💾 ${esc(t('setRememberSearch'))}</div>
                    <div class="setting-hint">${esc(t('setRememberSearchHint'))}</div>
                  </div>
                  <input type="checkbox" class="switch-input" data-set-key="rememberSearch" ${s.rememberSearch ? 'checked' : ''} />
                </label>
              </div>
            </div>

            <div class="panel-card settings-card">
              <h3 class="section-h3">${esc(t('setAppearanceTitle'))}</h3>
              <div class="setting-list">
                <div class="setting-row">
                  <div class="setting-name">${esc(t('setThemeLabel'))}</div>
                  <button type="button" class="btn btn-sm" id="setThemeToggleBtn">${isDark ? esc(t('themeLight')) : esc(t('themeDark'))}</button>
                </div>
                <div class="setting-row">
                  <div class="setting-name">${esc(t('setLangLabel'))}</div>
                  <div class="lang-switch">
                    ${['ru', 'uk', 'de', 'en'].map(l => `<button type="button" class="lang-btn ${curLang === l ? 'active' : ''}" data-set-lang="${l}">${l === 'uk' ? 'UA' : l.toUpperCase()}</button>`).join('')}
                  </div>
                </div>
                <div class="setting-row">
                  <div>
                    <div class="setting-name">${esc(t('setClearDataLabel'))}</div>
                    <div class="setting-hint">${esc(t('setClearDataHint'))}</div>
                  </div>
                  <button type="button" class="btn btn-xs" id="setClearSearchBtn">${esc(t('clearSearchBtn'))}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-set-key]').forEach(inp => {
      inp.addEventListener('change', () => {
        updateSetting(inp.dataset.setKey, inp.checked);
        renderSettingsTab(container, callbacks);
      });
    });

    const demoBox = container.querySelector('#chibiDemoStage');
    container.querySelectorAll('[data-chibi-demo]').forEach(btn => {
      btn.addEventListener('click', () => {
        demoReaction(btn.dataset.chibiDemo, demoBox);
        if (!getSettings().chibiEnabled) renderSettingsTab(container, callbacks);
      });
    });

    const themeBtn = container.querySelector('#setThemeToggleBtn');
    if (themeBtn && callbacks && callbacks.onToggleTheme) {
      themeBtn.addEventListener('click', () => {
        callbacks.onToggleTheme();
        renderSettingsTab(container, callbacks);
      });
    }

    container.querySelectorAll('[data-set-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (callbacks && callbacks.onChangeLang) callbacks.onChangeLang(btn.dataset.setLang);
      });
    });

    const clearBtn = container.querySelector('#setClearSearchBtn');
    if (clearBtn && callbacks && callbacks.onClearSearch) {
      clearBtn.addEventListener('click', () => callbacks.onClearSearch());
    }
  }

  window.AusbildungSettings = {
    get: getSettings,
    update: updateSetting,
    onChange: onSettingsChange,
    renderTab: renderSettingsTab
  };

  window.AusbildungChibi = {
    reactToCard,
    demoReaction,
    hide: hideActorImmediately
  };
})();
