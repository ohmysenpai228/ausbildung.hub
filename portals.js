window.AUSBILDUNG_PORTALS = [
  {
    id: 'arbeitsagentur',
    name: 'Arbeitsagentur',
    domain: 'arbeitsagentur.de',
    badgeColor: '#C8102E',
    mode: 'live',
    note: 'Государственная биржа (Live API)',
    buildUrl: (was, wo) => {
      const p = new URLSearchParams({ angebotsart: '4' });
      if (was) p.set('was', was);
      if (wo) p.set('wo', wo);
      return `https://www.arbeitsagentur.de/jobsuche/suche?${p.toString()}`;
    }
  },
  {
    id: 'ausbildung_de',
    name: 'Ausbildung.de',
    domain: 'ausbildung.de',
    badgeColor: '#0073E6',
    mode: 'aggregated',
    note: 'Крупнейший портал (в ленте + ссылка)',
    buildUrl: (was, wo) => {
      const q = encodeURIComponent([was, wo].filter(Boolean).join(' '));
      return `https://www.ausbildung.de/suche/?search=${q}`;
    }
  },
  {
    id: 'azubiyo',
    name: 'Azubiyo',
    domain: 'azubiyo.de',
    badgeColor: '#E85D04',
    mode: 'direct',
    note: 'Подбор мест + отзывы учеников',
    buildUrl: (was, wo) => {
      const p = new URLSearchParams();
      if (was) p.set('q', was);
      if (wo) p.set('location', wo);
      return `https://www.azubiyo.de/stellenmarkt/?${p.toString()}`;
    }
  },
  {
    id: 'aubi_plus',
    name: 'AUBI-plus',
    domain: 'aubi-plus.de',
    badgeColor: '#0F766E',
    mode: 'direct',
    note: 'Проверенные учебные фирмы',
    buildUrl: (was, wo) => {
      const p = new URLSearchParams();
      if (was) p.set('q', was);
      if (wo) p.set('l', wo);
      return `https://www.aubi-plus.de/ausbildungsplaetze/?${p.toString()}`;
    }
  },
  {
    id: 'ihk',
    name: 'IHK Lehrstellenbörse',
    domain: 'ihk-lehrstellenboerse.de',
    badgeColor: '#1D4ED8',
    mode: 'direct',
    note: 'Официальная палата IHK',
    buildUrl: (was, wo) => {
      const p = new URLSearchParams();
      if (was) p.set('query', was);
      if (wo) p.set('location', wo);
      return `https://www.ihk-lehrstellenboerse.de/suche?${p.toString()}`;
    }
  },
  {
    id: 'hwk',
    name: 'HWK Lehrstellenradar',
    domain: 'lehrstellen-radar.de',
    badgeColor: '#7C3AED',
    mode: 'direct',
    note: 'Ремесло и техника (Handwerk)',
    buildUrl: (was, wo) => {
      const p = new URLSearchParams();
      if (was) p.set('beruf', was);
      if (wo) p.set('ort', wo);
      return `https://www.lehrstellen-radar.de/5100,0,lsrsearch.html?${p.toString()}`;
    }
  },
  {
    id: 'azubi_de',
    name: 'Azubi.de',
    domain: 'azubi.de',
    badgeColor: '#0284C7',
    mode: 'aggregated',
    note: 'В ленте + прямой поиск',
    buildUrl: (was, wo) => {
      const p = new URLSearchParams();
      if (was) p.set('text', was);
      if (wo) p.set('location', wo);
      return `https://www.azubi.de/ausbildungsplatz?${p.toString()}`;
    }
  },
  {
    id: 'studyflix',
    name: 'Studyflix',
    domain: 'studyflix.de',
    badgeColor: '#2563EB',
    mode: 'aggregated',
    note: 'В ленте + прямой поиск',
    buildUrl: (was, wo) => {
      const p = new URLSearchParams();
      if (was) p.set('q', was);
      if (wo) p.set('location', wo);
      return `https://studyflix.de/ausbildung/suche?${p.toString()}`;
    }
  },
  {
    id: 'stepstone',
    name: 'StepStone',
    domain: 'stepstone.de',
    badgeColor: '#4338CA',
    mode: 'direct',
    note: 'Крупные корпорации Германии',
    buildUrl: (was, wo) => {
      const q = encodeURIComponent(`Ausbildung ${was || ''}`.trim());
      const l = wo ? `&where=${encodeURIComponent(wo)}` : '';
      return `https://www.stepstone.de/jobs/${q}?action=facet_selected${l}`;
    }
  },
  {
    id: 'indeed',
    name: 'Indeed.de',
    domain: 'de.indeed.com',
    badgeColor: '#1E3A8A',
    mode: 'direct',
    note: 'Агрегатор вакансий',
    buildUrl: (was, wo) => {
      const p = new URLSearchParams({ q: `Ausbildung ${was || ''}`.trim() });
      if (wo) p.set('l', wo);
      return `https://de.indeed.com/jobs?${p.toString()}`;
    }
  },
  {
    id: 'dein_ausbildungsplatz',
    name: 'dein-ausbildungsplatz.de',
    domain: 'dein-ausbildungsplatz.de',
    badgeColor: '#059669',
    mode: 'direct',
    note: 'Поиск мест рядом на карте («Um die Ecke»)',
    buildUrl: () => 'https://www.dein-ausbildungsplatz.de/'
  },
  {
    id: 'ausbildung_nrw',
    name: 'Ausbildung.nrw',
    domain: 'ausbildung.nrw',
    badgeColor: '#16A34A',
    mode: 'direct',
    note: 'Официальный портал Аусбильдунга в NRW',
    buildUrl: () => 'https://www.ausbildung.nrw/'
  },
  {
    id: 'meinestadt',
    name: 'meinestadt.de',
    domain: 'jobs.meinestadt.de',
    badgeColor: '#047857',
    mode: 'direct',
    note: 'Локальные компании по городам',
    buildUrl: (was, wo) => {
      const p = new URLSearchParams({ words: `Ausbildung ${was || ''}`.trim() });
      if (wo) p.set('location', wo);
      return `https://jobs.meinestadt.de/deutschland/suche?${p.toString()}`;
    }
  },
  {
    id: 'arbeitnow',
    name: 'Arbeitnow',
    domain: 'arbeitnow.com',
    badgeColor: '#B45309',
    mode: 'live',
    note: 'Международные и IT-фирмы (Live API)',
    buildUrl: (was, wo) => {
      const q = encodeURIComponent([was || 'Ausbildung', wo].filter(Boolean).join(' '));
      return `https://www.arbeitnow.com/jobs?q=${q}`;
    }
  }
];

window.POPULAR_PROFESSIONS = [
  { label: 'IT / Информатика', query: 'Fachinformatiker' },
  { label: 'Медицина / Уход', query: 'Pflegefachmann' },
  { label: 'Офис / Бюро', query: 'Kaufmann Büromanagement' },
  { label: 'Автомеханик (Kfz)', query: 'Kfz-Mechatroniker' },
  { label: 'Отель / Сервис', query: 'Hotelfachmann' },
  { label: 'Электрик', query: 'Elektroniker' },
  { label: 'Повар', query: 'Koch' },
  { label: 'Логистика / Склад', query: 'Fachkraft Lagerlogistik' },
  { label: 'Стоматология', query: 'Zahnmedizinische Fachangestellte' },
  { label: 'Мехатроника', query: 'Mechatroniker' }
];

window.POPULAR_CITIES = [
  'Berlin', 'München', 'Hamburg', 'Frankfurt am Main', 'Köln', 'Stuttgart', 'Düsseldorf', 'Leipzig'
];

window.FALLBACK_VACANCIES = [
  {
    id: 'demo-1',
    refnr: '10000-1209135603-S',
    title: 'Ausbildung Fachinformatiker/in – Systemintegration (m/w/d)',
    profession: 'Fachinformatiker/in - Systemintegration',
    company: 'Stadt Fürstenwalde (Spree) – Stadtverwaltung',
    city: 'Fürstenwalde/Spree',
    plz: '15517',
    region: 'Brandenburg',
    street: 'Am Markt 4',
    lat: 52.3662,
    lng: 14.0645,
    startDate: '2027-09-01',
    publishedDate: '2026-12-23',
    salary1: 1368.26,
    salary2: 1418.20,
    salary3: 1464.02,
    source: { id: 'arbeitsagentur', name: 'Arbeitsagentur', color: '#C8102E' },
    url: 'https://www.arbeitsagentur.de/jobsuche/jobdetail/10000-1209135603-S',
    detailsLoaded: true,
    contact: {
      emails: ['bewerbungen@fuerstenwalde-spree.de'],
      primaryEmail: 'bewerbungen@fuerstenwalde-spree.de',
      recipient: 'Herr Fischer (Amt Z2 – Personalwesen)',
      phone: '03361 / 557-183',
      deadline: '07.02.2027',
      germanLevel: 'Deutsch B2',
      degreeCode: 'MITTLERE_REIFE_MITTLERER_BILDUNGSABSCHLUSS',
      benefitTokens: [{ key: 'vacation', n: 31 }, { key: 'flex' }, { key: 'jobrad' }, { key: 'uebernahme' }],
      companyInfo: {
        typeKey: 'public',
        size: '350',
        about: 'Коммунальная администрация города Фюрстенвальде с собственным IT-управлением (Amt Z3).',
        website: 'https://www.fuerstenwalde-spree.de',
        kununuUrl: 'https://www.kununu.com/de/search?q=Stadt+F%C3%BCrstenwalde'
      },
      shortSummary: '3-летняя дуальная учёба в IT-отделе мэрии: серверы, сети, IT-инфраструктура. Тарифная зарплата TVAöD (1 368 € – 1 464 €), 31 день отпуска, JobRad и высокие шансы на постоянный контракт.',
      fullDescription: 'Ausbildung zum/zur Fachinformatiker/in (m/w/d) in der Fachrichtung Systemintegration bei der Stadtverwaltung Fürstenwalde/Spree. Bitte senden Sie Ihre Bewerbungsunterlagen idealerweise in einer PDF-Datei per E-Mail an bewerbungen@fuerstenwalde-spree.de. Ansprechpartner im Amt Z2 - Personalwesen: Herr Fischer (Tel. 03361/557-183).'
    }
  },
  {
    id: 'demo-2',
    refnr: '10000-1208743684-S',
    title: 'Ausbildung Pflegefachmann / Pflegefachfrau (m/w/d)',
    profession: 'Pflegefachmann/-frau',
    company: 'Seniorenstiftung Prenzlauer Berg',
    city: 'Berlin',
    plz: '10409',
    region: 'Berlin',
    street: 'Gürtelstraße 33',
    lat: 52.5488,
    lng: 13.4412,
    startDate: '2027-04-01',
    publishedDate: '2026-12-21',
    salary1: 1340,
    salary2: 1402,
    salary3: 1503,
    source: { id: 'arbeitsagentur', name: 'Arbeitsagentur', color: '#C8102E' },
    url: 'https://www.arbeitsagentur.de/jobsuche/jobdetail/10000-1208743684-S',
    detailsLoaded: true,
    contact: {
      emails: ['bewerbung@seniorenstiftung.org', 'anet.raatz@seniorenstiftung.org'],
      primaryEmail: 'bewerbung@seniorenstiftung.org',
      recipient: 'Frau Anet Raatz (Ausbildungsleitung)',
      phone: '030 / 428447-0',
      deadline: null,
      germanLevel: 'Deutsch B2',
      degreeCode: 'MITTLERE_REIFE_MITTLERER_BILDUNGSABSCHLUSS',
      benefitTokens: [{ key: 'ticket' }, { key: 'uebernahme' }, { key: 'tarif' }],
      companyInfo: {
        typeKey: 'medical',
        size: '420',
        about: 'Некоммерческий фонд ухода в районе Пренцлауэр-Берг (Берлин) с современной базой практики.',
        website: 'https://www.seniorenstiftung.org',
        kununuUrl: 'https://www.kununu.com/de/search?q=Seniorenstiftung+Prenzlauer+Berg'
      },
      shortSummary: 'Генералистический Аусбильдунг в уходе в Берлине с личным наставником (Praxisanleitung). Стабильный тариф, доплата за проездной BVG и гарантия трудоустройства после экзамена.',
      fullDescription: 'Ausbildung zur Pflegefachkraft bei der Seniorenstiftung Prenzlauer Berg in Berlin. Senden Sie Ihre Bewerbung per E-Mail an bewerbung@seniorenstiftung.org (Ansprechpartnerin: Frau Anet Raatz, anet.raatz@seniorenstiftung.org).'
    }
  },
  {
    id: 'demo-3',
    refnr: 'demo-ausbildung-de-01',
    title: 'Ausbildung Kaufmann/-frau für Büromanagement (m/w/d)',
    profession: 'Kaufmann/-frau - Büromanagement',
    company: 'Hanseatische Logistik & Service GmbH',
    city: 'Hamburg',
    plz: '20457',
    region: 'Hamburg',
    street: 'Am Sandtorkai 54',
    lat: 53.5435,
    lng: 9.9921,
    startDate: '2027-08-01',
    publishedDate: '2026-12-22',
    salary1: 1120,
    salary2: 1210,
    salary3: 1310,
    source: { id: 'ausbildung_de', name: 'Ausbildung.de', color: '#0073E6' },
    url: 'https://www.ausbildung.de/suche/?search=Kaufmann+B%C3%BCromanagement+Hamburg',
    detailsLoaded: true,
    contact: {
      emails: ['ausbildung@hanseatische-logistik.de'],
      primaryEmail: 'ausbildung@hanseatische-logistik.de',
      recipient: 'Frau Katharina Becker (HR & Recruiting)',
      phone: '040 / 38042-110',
      deadline: '31.03.2027',
      germanLevel: 'Deutsch B2',
      degreeCode: 'MITTLERE_REIFE_MITTLERER_BILDUNGSABSCHLUSS',
      benefitTokens: [{ key: 'ticket' }, { key: 'vacation', n: 30 }],
      companyInfo: {
        typeKey: 'gmbh',
        size: '180',
        about: 'Логистическая и сервисная компания в портовом районе HafenCity Гамбурга.',
        website: 'https://hanseatische-logistik.de',
        kununuUrl: 'https://www.kununu.com/de/search?q=Hanseatische+Logistik'
      },
      shortSummary: 'Офисное управление, работа с клиентами, счетами и документооборотом в портовом районе Гамбурга. Оплата проездного Deutschlandticket и 30 дней отпуска.',
      fullDescription: 'Wir suchen motivierte Auszubildende für Büromanagement. Bitte senden Sie Lebenslauf und Zeugnisse per E-Mail an Frau Katharina Becker unter ausbildung@hanseatische-logistik.de.'
    }
  },
  {
    id: 'demo-4',
    refnr: 'demo-studyflix-01',
    title: 'Ausbildung Kfz-Mechatroniker/in – Pkw-Technik (m/w/d)',
    profession: 'Kraftfahrzeugmechatroniker/in',
    company: 'Autohaus Südwest GmbH & Co. KG',
    city: 'München',
    plz: '80992',
    region: 'Bayern',
    street: 'Dachauer Str. 210',
    lat: 48.1765,
    lng: 11.5256,
    startDate: '2027-09-01',
    publishedDate: '2026-12-20',
    salary1: 1080,
    salary2: 1160,
    salary3: 1260,
    source: { id: 'studyflix', name: 'Studyflix', color: '#2563EB' },
    url: 'https://studyflix.de/ausbildung/suche?q=Kfz-Mechatroniker&location=M%C3%BCnchen',
    detailsLoaded: true,
    contact: {
      emails: ['karriere@autohaus-suedwest.de'],
      primaryEmail: 'karriere@autohaus-suedwest.de',
      recipient: 'Herr Markus Lindner (Werkstattleitung)',
      phone: '089 / 14902-45',
      deadline: null,
      germanLevel: 'Deutsch B1/B2',
      degreeCode: 'HAUPTSCHULABSCHLUSS',
      benefitTokens: [{ key: 'tarif' }, { key: 'uebernahme' }],
      companyInfo: {
        typeKey: 'auto',
        size: '95',
        about: 'Сертифицированный автоцентр и мастерская по обслуживанию легковых и электроавтомобилей в Мюнхене.',
        website: 'https://autohaus-suedwest.de',
        kununuUrl: 'https://www.kununu.com/de/search?q=Autohaus+Suedwest'
      },
      shortSummary: 'Диагностика, электромобили и техобслуживание легковых авто. 3,5 года обучения, современная мастерская, рабочая одежда и скидки на обслуживание авто.',
      fullDescription: 'Interesse an moderner Fahrzeugtechnik? Bewerbungen bitte direkt an Herrn Markus Lindner per E-Mail an karriere@autohaus-suedwest.de.'
    }
  },
  {
    id: 'demo-5',
    refnr: 'demo-azubi-01',
    title: 'Ausbildung Hotelfachmann / Hotelfachfrau (m/w/d)',
    profession: 'Hotelfachmann/-frau',
    company: 'Rheinblick Grand Hotel GmbH',
    city: 'Köln',
    plz: '50667',
    region: 'Nordrhein-Westfalen',
    street: 'Rheinuferpromenade 12',
    lat: 50.9395,
    lng: 6.9632,
    startDate: '2027-08-01',
    publishedDate: '2026-12-19',
    salary1: 1150,
    salary2: 1250,
    salary3: 1350,
    source: { id: 'azubi_de', name: 'Azubi.de', color: '#0284C7' },
    url: 'https://www.azubi.de/ausbildungsplatz?text=Hotelfachmann&location=K%C3%B6ln',
    detailsLoaded: true,
    contact: {
      emails: ['personal@rheinblick-hotel.de'],
      primaryEmail: 'personal@rheinblick-hotel.de',
      recipient: 'Frau Julia Hoffmann (Personalabteilung)',
      phone: '0221 / 92014-88',
      deadline: null,
      germanLevel: 'Deutsch B1/B2',
      degreeCode: 'HAUPTSCHULABSCHLUSS',
      benefitTokens: [{ key: 'housing' }, { key: 'ticket' }],
      companyInfo: {
        typeKey: 'hotel',
        size: '140',
        about: '4-звёздочный отель на набережной Рейна в центре Кёльна с собственной программой для Azubis.',
        website: 'https://rheinblick-hotel.de',
        kununuUrl: 'https://www.kununu.com/de/search?q=Rheinblick+Grand+Hotel'
      },
      shortSummary: 'Практика на ресепшене, в ресторане и отделе бронирования 4* отеля в центре Кёльна. Бесплатное питание на смене, помощь с жильём на первые 3 месяца и оплачиваемый Jobticket.',
      fullDescription: 'Starte deine Karriere in der Hotellerie! Bewerbung an Frau Julia Hoffmann: personal@rheinblick-hotel.de.'
    }
  },
  {
    id: 'demo-6',
    refnr: 'demo-arbeitnow-01',
    title: 'Ausbildung Fachinformatiker/in Anwendungsentwicklung (m/w/d)',
    profession: 'Fachinformatiker/in - Anwendungsentwicklung',
    company: 'CloudWerk Software Solutions GmbH',
    city: 'Frankfurt am Main',
    plz: '60329',
    region: 'Hessen',
    street: 'Taunusstraße 41',
    lat: 50.1098,
    lng: 8.6675,
    startDate: '2027-08-01',
    publishedDate: '2026-12-22',
    salary1: 1250,
    salary2: 1350,
    salary3: 1480,
    source: { id: 'arbeitnow', name: 'Arbeitnow', color: '#B45309' },
    url: 'https://www.arbeitnow.com/jobs?q=Ausbildung+Frankfurt',
    detailsLoaded: true,
    contact: {
      emails: ['jobs@cloudwerk-solutions.de'],
      primaryEmail: 'jobs@cloudwerk-solutions.de',
      recipient: 'Herr Daniel Weber (Tech Recruiting)',
      phone: '069 / 71043-20',
      deadline: '15.04.2027',
      germanLevel: 'Deutsch B2 + English',
      degreeCode: 'MITTLERE_REIFE_MITTLERER_BILDUNGSABSCHLUSS',
      benefitTokens: [{ key: 'homeoffice' }, { key: 'vacation', n: 30 }],
      companyInfo: {
        typeKey: 'gmbh',
        size: '65',
        about: 'Продуктовая IT-компания во Франкфурте, разрабатывающая облачные веб-решения.',
        website: 'https://cloudwerk-solutions.de',
        kununuUrl: 'https://www.kununu.com/de/search?q=CloudWerk+Software'
      },
      shortSummary: 'Разработка веб-приложений (JavaScript, Python, SQL) в небольшой продуктовой IT-команде. Гибридный формат (Homeoffice 2 дня), MacBook для учёбы и менторство от Senior-разработчиков.',
      fullDescription: 'Du programmierst gern? Bewirb dich bei Herrn Daniel Weber unter jobs@cloudwerk-solutions.de.'
    }
  }
];
