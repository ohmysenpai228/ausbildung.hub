(function () {
  const TEMPLATES = [
    {
      id: 'it',
      icon: '💻',
      tag: 'IT',
      title: {
        ru: 'IT / Fachinformatiker (Systemintegration & Dev)',
        uk: 'IT / Fachinformatiker (Systemintegration & Dev)',
        de: 'IT / Fachinformatiker/in',
        en: 'IT / Computer Science Specialist'
      },
      profession: 'Fachinformatiker/in für Anwendungsentwicklung',
      body: (v) => `${v.header}

Bewerbung um einen Ausbildungsplatz als ${v.profession}

${v.greeting}

mit großem Interesse habe ich Ihre Stellenausschreibung für die Ausbildung als ${v.profession} bei ${v.company} entdeckt. Moderne Software, Netzwerke und das Lösen technischer Probleme begeistern mich bereits seit mehreren Jahren – deshalb möchte ich meine Leidenschaft nun in einer praxisnahen Ausbildung in Ihrem Unternehmen zum Beruf machen.

In meiner Freizeit beschäftige ich mich intensiv mit Computern, Webtechnologien (HTML, CSS, JavaScript) sowie Grundlagen der Programmierung und Fehleranalyse. Dabei schätze ich besonders strukturiertes Arbeiten, logisches Denken und das stetige Lernen neuer Tools. Meine Deutschkenntnisse (${v.german}) baue ich kontinuierlich weiter aus und arbeite sicher mit gängigen digitalen Anwendungen.

An ${v.company} überzeugt mich besonders die praxisorientierte Ausbildung und die Möglichkeit, früh Verantwortung in realen IT-Projekten zu übernehmen. Zuverlässigkeit, Teamgeist und hohe Lernbereitschaft sind für mich selbstverständlich.

Über eine Einladung zu einem persönlichen Vorstellungsgespräch – oder einem kurzen Probearbeitstag – freue ich mich sehr.

Mit freundlichen Grüßen

${v.name}`
    },
    {
      id: 'pflege',
      icon: '🩺',
      tag: 'Medizin',
      title: {
        ru: 'Медицина / Pflegefachmann (уход)',
        uk: 'Медицина / Pflegefachmann (догляд)',
        de: 'Pflegefachmann / Pflegefachfrau',
        en: 'Nursing / Healthcare Specialist'
      },
      profession: 'Pflegefachmann / Pflegefachfrau',
      body: (v) => `${v.header}

Bewerbung um einen Ausbildungsplatz als ${v.profession}

${v.greeting}

die Arbeit mit Menschen, Verantwortung zu übernehmen und anderen im Alltag wirklich zu helfen, motiviert mich jeden Tag. Aus diesem Grund bewerbe ich mich mit großer Freude um einen Ausbildungsplatz als ${v.profession} bei ${v.company}.

Durch meinen empathischen, ruhigen und geduldigen Umgang mit Menschen fällt es mir leicht, Vertrauen aufzubauen – auch in anspruchsvollen Situationen. Ich arbeite sehr gerne im Team, bin belastbar, pünktlich und bereit, im Schichtdienst zuverlässig Verantwortung zu tragen. Meine Deutschkenntnisse liegen aktuell auf dem Niveau ${v.german} und ich kommuniziere klar und freundlich mit Patientinnen, Patienten und Kolleginnen.

Besonders die fundierte Praxisanleitung und die vielseitigen Einsatzbereiche bei ${v.company} sprechen mich sehr an. Ich möchte die generalistische Pflegeausbildung mit vollem Einsatz absolvieren und langfristig in diesem sinnvollen Beruf wachsen.

Gerne überzeuge ich Sie in einem persönlichen Gespräch oder während eines kurzen Praktikums von meiner Motivation.

Mit freundlichen Grüßen

${v.name}`
    },
    {
      id: 'buero',
      icon: '📋',
      tag: 'Büro',
      title: {
        ru: 'Офис / Kaufmann für Büromanagement',
        uk: 'Офіс / Kaufmann für Büromanagement',
        de: 'Kaufmann/-frau für Büromanagement',
        en: 'Office Management Specialist'
      },
      profession: 'Kaufmann/-frau für Büromanagement',
      body: (v) => `${v.header}

Bewerbung um einen Ausbildungsplatz als ${v.profession}

${v.greeting}

Organisation, strukturierte Abläufe und ein freundlicher Umgang mit Kundinnen und Kunden gehören zu meinen größten Stärken. Daher bewerbe ich mich mit großem Interesse um die Ausbildung als ${v.profession} bei ${v.company}.

Ich arbeite sorgfältig, behalte auch bei mehreren Aufgaben gleichzeitig den Überblick und gehe sicher mit MS Office (Word, Excel, PowerPoint) sowie moderner E-Mail-Kommunikation um. Zudem bringe ich gute Deutschkenntnisse (${v.german}), schnelle Auffassungsgabe und Freude an kaufmännischen Themen wie Terminplanung, Auftragsbearbeitung und Buchhaltung mit.

Bei ${v.company} reizt mich besonders die vielseitige Ausbildung in einem professionellen Umfeld, in dem ich betriebliche Prozesse von Grund auf kennenlernen und das Team aktiv unterstützen kann.

Auf ein persönliches Kennenlernen in einem Vorstellungsgespräch freue ich mich sehr.

Mit freundlichen Grüßen

${v.name}`
    },
    {
      id: 'kfz',
      icon: '🔧',
      tag: 'Technik',
      title: {
        ru: 'Автомеханик / Kfz-Mechatroniker',
        uk: 'Автомеханік / Kfz-Mechatroniker',
        de: 'Kfz-Mechatroniker/in',
        en: 'Automotive Mechatronics Technician'
      },
      profession: 'Kfz-Mechatroniker/in',
      body: (v) => `${v.header}

Bewerbung um einen Ausbildungsplatz als ${v.profession}

${v.greeting}

Fahrzeugtechnik, Diagnose und handwerkliche Präzision begeistern mich schon lange. Mit großem Interesse habe ich gesehen, dass ${v.company} engagierte Auszubildende sucht, und bewerbe mich hiermit um einen Ausbildungsplatz als ${v.profession}.

Ich bringe handwerkliches Geschick, technisches Verständnis sowie große Freude am Reparieren und Analysieren mechanischer und elektronischer Systeme mit. Gerade die Verbindung aus klassischer Mechanik, moderner Elektronik und Elektromobilität macht diesen Beruf für mich extrem spannend. Im Team packe ich zuverlässig mit an, arbeite sorgfältig und habe Deutschkenntnisse auf Niveau ${v.german}.

Gerne möchte ich mein handwerkliches Talent in Ihrer Werkstatt unter Beweis stellen – sehr gerne auch im Rahmen eines kurzen Probearbeitstags.

Über eine Einladung zum Vorstellungsgespräch freue ich mich sehr.

Mit freundlichen Grüßen

${v.name}`
    },
    {
      id: 'hotel',
      icon: '🍽️',
      tag: 'Gastro',
      title: {
        ru: 'Отель и гастрономия / Hotelfachmann & Koch',
        uk: 'Готель і гастрономія / Hotelfachmann & Koch',
        de: 'Hotelfachmann/-frau & Koch/Köchin',
        en: 'Hospitality & Culinary Arts'
      },
      profession: 'Hotelfachmann / Hotelfachfrau',
      body: (v) => `${v.header}

Bewerbung um einen Ausbildungsplatz als ${v.profession}

${v.greeting}

Gästen ein Lächeln ins Gesicht zu zaubern und für erstklassigen Service zu sorgen, macht mir große Freude. Deshalb bewerbe ich mich mit Begeisterung um einen Ausbildungsplatz als ${v.profession} in Ihrem Haus ${v.company}.

Ich bin offen, kommunikativ, gepflegt und bewahre auch in stressigen Momenten Ruhe und Freundlichkeit. Durch meine Mehrsprachigkeit sowie Deutschkenntnisse (${v.german}) kann ich mich schnell auf internationale Gäste einstellen. Flexibilität, Teamfähigkeit und Einsatzbereitschaft auch an Wochenenden bringe ich selbstverständlich mit.

Das hohe Qualitätsniveau und die professionelle Atmosphäre bei ${v.company} motivieren mich sehr, das Handwerk der Hotellerie und Gastronomie von der Pike auf bei Ihnen zu lernen.

Über die Möglichkeit, mich persönlich bei Ihnen vorzustellen, freue ich mich sehr.

Mit freundlichen Grüßen

${v.name}`
    },
    {
      id: 'logistik',
      icon: '📦',
      tag: 'Logistik',
      title: {
        ru: 'Логистика и склад / Fachkraft Lagerlogistik',
        uk: 'Логістика та склад / Fachkraft Lagerlogistik',
        de: 'Fachkraft für Lagerlogistik',
        en: 'Warehouse & Logistics Specialist'
      },
      profession: 'Fachkraft für Lagerlogistik',
      body: (v) => `${v.header}

Bewerbung um einen Ausbildungsplatz als ${v.profession}

${v.greeting}

eine gut organisierte Logistik ist das Herzstück jedes erfolgreichen Unternehmens. Weil ich gerne praktisch anpacke und gleichzeitig organisiert und genau arbeite, bewerbe ich mich um die Ausbildung als ${v.profession} bei ${v.company}.

Zuverlässigkeit, körperliche Fitness, Pünktlichkeit und Verantwortungsbewusstsein zeichnen mich aus. Der Umgang mit digitalen Systemen, Warenprüfung und das sorgfältige Planen von Abläufen machen mir Spaß. Ich kommuniziere sicher im Team (${v.german}) und lerne neue Arbeitsabläufe sehr schnell.

Gerne möchte ich das Logistikteam von ${v.company} tatkräftig unterstützen und alle Bereiche von der Warenannahme bis zum Versand professionell erlernen.

Ich freue mich sehr über eine Einladung zu einem persönlichen Gespräch.

Mit freundlichen Grüßen

${v.name}`
    },
    {
      id: 'universal',
      icon: '✨',
      tag: 'Universal',
      title: {
        ru: 'Универсальный шаблон (для любой профессии / переезда)',
        uk: 'Універсальний шаблон (для будь-якої професії)',
        de: 'Universal-Vorlage (für alle Berufe & Quereinstieg)',
        en: 'Universal Template (any Ausbildung / international)'
      },
      profession: 'Auszubildende/r (m/w/d)',
      body: (v) => `${v.header}

Bewerbung um einen Ausbildungsplatz als ${v.profession}

${v.greeting}

mit großem Interesse habe ich Ihr Ausbildungsangebot bei ${v.company} gelesen und bewerbe mich hiermit voller Motivation um einen Ausbildungsplatz als ${v.profession}.

Besonders an der dualen Ausbildung in Deutschland schätze ich die direkte Verbindung von Praxis im Betrieb und fundierter Theorie in der Berufsschule. Ich bin lernbereit, zuverlässig, arbeite gerne im Team und möchte mir langfristig eine solide berufliche Zukunft aufbauen. Meine Deutschkenntnisse (${v.german}) verbessere ich aktiv jeden Tag und bringe hohe Eigeninitiative sowie Sorgfalt mit.

Gerne möchte ich mein Engagement bei ${v.company} einbringen und freue mich sehr auf die Gelegenheit, Sie in einem persönlichen Vorstellungsgespräch oder bei einem kurzen Probearbeiten kennenzulernen.

Mit freundlichen Grüßen

${v.name}`
    }
  ];

  let activeTemplateId = 'it';
  const formState = {
    name: '',
    city: '',
    profession: '',
    company: '',
    recipient: '',
    german: 'B2'
  };

  function getLang() {
    return window.AusbildungI18n ? window.AusbildungI18n.getLang() : 'ru';
  }

  function t(key, vars) {
    return window.AusbildungI18n ? window.AusbildungI18n.t(key, vars) : key;
  }

  function formatTodayDE() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}.${mm}.${d.getFullYear()}`;
  }

  function buildGreeting(rec) {
    const r = (rec || '').trim();
    if (/^frau\s+/i.test(r)) return `Sehr geehrte ${r},`;
    if (/^herrn?\s+/i.test(r)) return `Sehr geehrter ${r.replace(/^herrn\b/i, 'Herr')},`;
    return 'Sehr geehrte Damen und Herren,';
  }

  function buildLetterText(tpl) {
    const name = formState.name.trim() || '[Ihr Vor- und Nachname]';
    const city = formState.city.trim() || '[Ihre Stadt]';
    const profession = formState.profession.trim() || tpl.profession;
    const company = formState.company.trim() || '[Name des Unternehmens]';
    const greeting = buildGreeting(formState.recipient);
    const german = formState.german || 'B2';
    const header = `${name}\n${city}, den ${formatTodayDE()}\n\nAn: ${company}`;
    return tpl.body({ header, name, city, profession, company, greeting, german });
  }

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function render(container, onCopyNotify) {
    if (!container) return;
    const lang = getLang();
    const activeTpl = TEMPLATES.find(x => x.id === activeTemplateId) || TEMPLATES[0];
    const letterText = buildLetterText(activeTpl);

    container.innerHTML = `
      <div class="anschreiben-layout">
        <div class="anschreiben-sidebar">
          <div class="panel-card">
            <h3 class="section-h3">${esc(t('anTemplatesTitle'))}</h3>
            <div class="tpl-list">
              ${TEMPLATES.map(tpl => `
                <button type="button" class="tpl-item ${tpl.id === activeTpl.id ? 'active' : ''}" data-tpl-id="${tpl.id}">
                  <span class="tpl-icon">${tpl.icon}</span>
                  <span class="tpl-name">${esc(tpl.title[lang] || tpl.title.ru)}</span>
                  <span class="ac-tag">${esc(tpl.tag)}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="panel-card tips-card">
            <h3 class="section-h3">${esc(t('anTipsTitle'))}</h3>
            <ul class="tips-list">
              <li>${esc(t('anTip1'))}</li>
              <li>${esc(t('anTip2'))}</li>
              <li>${esc(t('anTip3'))}</li>
              <li>${esc(t('anTip4'))}</li>
            </ul>
          </div>
        </div>

        <div class="anschreiben-main">
          <div class="panel-card">
            <div class="an-head">
              <div>
                <h2 class="an-title">${esc(activeTpl.icon + ' ' + (activeTpl.title[lang] || activeTpl.title.ru))}</h2>
                <p class="an-sub">${esc(t('anSubHint'))}</p>
              </div>
              <div class="an-actions">
                <button type="button" class="btn btn-primary btn-sm" id="anCopyBtn">${esc(t('btnCopyText'))}</button>
                <button type="button" class="btn btn-sm" id="anDownloadBtn">⬇ .txt</button>
              </div>
            </div>

            <div class="an-fields-grid">
              <label class="an-field">
                <span>${esc(t('anFieldName'))}</span>
                <input type="text" id="anNameInput" class="an-input" value="${esc(formState.name)}" placeholder="Max Mustermann" />
              </label>
              <label class="an-field">
                <span>${esc(t('anFieldCity'))}</span>
                <input type="text" id="anCityInput" class="an-input" value="${esc(formState.city)}" placeholder="Berlin" />
              </label>
              <label class="an-field">
                <span>${esc(t('anFieldCompany'))}</span>
                <input type="text" id="anCompanyInput" class="an-input" value="${esc(formState.company)}" placeholder="Siemens AG" />
              </label>
              <label class="an-field">
                <span>${esc(t('anFieldRecipient'))}</span>
                <input type="text" id="anRecipientInput" class="an-input" value="${esc(formState.recipient)}" placeholder="Frau Müller / Herr Weber" />
              </label>
              <label class="an-field">
                <span>${esc(t('anFieldProf'))}</span>
                <input type="text" id="anProfInput" class="an-input" value="${esc(formState.profession)}" placeholder="${esc(activeTpl.profession)}" />
              </label>
              <label class="an-field">
                <span>${esc(t('anFieldGerman'))}</span>
                <select id="anGermanSelect" class="an-input">
                  ${['B1', 'B2', 'C1', 'Muttersprache'].map(lv => `<option value="${lv}" ${formState.german === lv ? 'selected' : ''}>${lv}</option>`).join('')}
                </select>
              </label>
            </div>

            <textarea id="anPreviewArea" class="an-preview-textarea">${esc(letterText)}</textarea>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.tpl-item').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTemplateId = btn.dataset.tplId;
        render(container, onCopyNotify);
      });
    });

    const preview = container.querySelector('#anPreviewArea');
    const syncPreview = () => {
      const tpl = TEMPLATES.find(x => x.id === activeTemplateId) || TEMPLATES[0];
      preview.value = buildLetterText(tpl);
    };

    const bindInput = (sel, key) => {
      const inp = container.querySelector(sel);
      if (!inp) return;
      inp.addEventListener('input', () => {
        formState[key] = inp.value;
        syncPreview();
      });
    };

    bindInput('#anNameInput', 'name');
    bindInput('#anCityInput', 'city');
    bindInput('#anCompanyInput', 'company');
    bindInput('#anRecipientInput', 'recipient');
    bindInput('#anProfInput', 'profession');
    bindInput('#anGermanSelect', 'german');

    const copyBtn = container.querySelector('#anCopyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', e => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(preview.value).catch(() => {});
        }
        if (window.AusbildungFX) window.AusbildungFX.launchConfetti(e);
        if (onCopyNotify) onCopyNotify(t('toastAnschreibenCopied'));
      });
    }

    const dlBtn = container.querySelector('#anDownloadBtn');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => {
        const blob = new Blob([preview.value], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Anschreiben_${activeTpl.id}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });
    }
  }

  window.AusbildungAnschreiben = { render };
})();
