(function () {
  const IGNORED_EMAIL_RE = /(noreply|no-reply|donotreply|datenschutz|privacy|gdpr|dsgvo|example\.|sentry|wixpress|support@arbeitsagentur|info@ausbildung\.de|support@studyflix|kontakt@azubiyo|info@azubi\.de|kundenservice@stepstone)/i;
  const PRIORITY_EMAIL_RE = /(bewerb|karriere|career|ausbildung|azubi|personal|hr|recruit|jobs|talent|praktik)/i;
  const FREEMAIL_DOMAINS = new Set(['gmail.com', 'googlemail.com', 'web.de', 'gmx.de', 'gmx.net', 't-online.de', 'yahoo.com', 'yahoo.de', 'outlook.com', 'outlook.de', 'hotmail.com', 'hotmail.de', 'icloud.com', 'freenet.de', 'aol.com', 'posteo.de', 'mailbox.org', 'proton.me', 'protonmail.com']);

  const PORTAL_HOST_MAP = [
    { match: /ausbildung\.de/i, id: 'ausbildung_de', name: 'Ausbildung.de', color: '#0073E6' },
    { match: /azubiyo\.de/i, id: 'azubiyo', name: 'Azubiyo', color: '#E85D04' },
    { match: /aubi-plus\.de/i, id: 'aubi_plus', name: 'AUBI-plus', color: '#0F766E' },
    { match: /ihk-lehrstellenboerse|ihk\.de/i, id: 'ihk', name: 'IHK', color: '#1D4ED8' },
    { match: /lehrstellen-radar|hwk/i, id: 'hwk', name: 'HWK', color: '#7C3AED' },
    { match: /azubi\.de/i, id: 'azubi_de', name: 'Azubi.de', color: '#0284C7' },
    { match: /studyflix\.de/i, id: 'studyflix', name: 'Studyflix', color: '#2563EB' },
    { match: /stepstone\.de/i, id: 'stepstone', name: 'StepStone', color: '#4338CA' },
    { match: /indeed\./i, id: 'indeed', name: 'Indeed', color: '#1E3A8A' },
    { match: /dein-ausbildungsplatz\.de/i, id: 'dein_ausbildungsplatz', name: 'dein-ausbildungsplatz.de', color: '#059669' },
    { match: /ausbildung\.nrw/i, id: 'ausbildung_nrw', name: 'Ausbildung.nrw', color: '#16A34A' },
    { match: /meinestadt\.de/i, id: 'meinestadt', name: 'meinestadt.de', color: '#047857' },
    { match: /hogapage\.de/i, id: 'hogapage', name: 'Hogapage', color: '#BE123C' },
    { match: /heyjobs\./i, id: 'heyjobs', name: 'HeyJobs', color: '#0D9488' },
    { match: /finest-jobs/i, id: 'finest_jobs', name: 'Finest-Jobs', color: '#475569' },
    { match: /arbeitnow\.com/i, id: 'arbeitnow', name: 'Arbeitnow', color: '#B45309' },
    { match: /arbeitsagentur\.de/i, id: 'arbeitsagentur', name: 'Arbeitsagentur', color: '#C8102E' }
  ];

  function detectSourcePortal(externeUrl, partnerName) {
    const checkStr = `${externeUrl || ''} ${partnerName || ''}`.trim();
    if (checkStr) {
      for (const entry of PORTAL_HOST_MAP) {
        if (entry.match.test(checkStr)) {
          return { id: entry.id, name: entry.name, color: entry.color };
        }
      }
      if (externeUrl) {
        try {
          const host = new URL(externeUrl).hostname.replace(/^www\./, '');
          return { id: 'partner', name: host, color: '#475569' };
        } catch (e) {}
      }
    }
    return { id: 'arbeitsagentur', name: 'Arbeitsagentur', color: '#C8102E' };
  }

  function cleanDescText(text) {
    return String(text || '')
      .replace(/\\([*_~#])/g, '$1')
      .replace(/(^|\s)#+\s*/g, ' ')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\r?\n+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function extractEmails(text) {
    if (!text) return [];
    const matches = text.match(/\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b/g) || [];
    const unique = [];
    const seen = new Set();
    for (let raw of matches) {
      raw = raw.replace(/[.,;:!?)]+$/, '');
      const lower = raw.toLowerCase();
      if (seen.has(lower) || IGNORED_EMAIL_RE.test(lower)) continue;
      seen.add(lower);
      unique.push(raw);
    }
    unique.sort((a, b) => {
      const pa = PRIORITY_EMAIL_RE.test(a) ? 0 : 1;
      const pb = PRIORITY_EMAIL_RE.test(b) ? 0 : 1;
      return pa - pb;
    });
    return unique;
  }

  function cleanPersonName(raw) {
    if (!raw) return null;
    let s = raw.replace(/\s+/g, ' ').trim();
    s = s.replace(/[.,;:!?\-–—]+$/, '').trim();
    s = s.replace(/\s+(unter|per|telefonisch|erreichen|steht|hilft|freut|zur|im|am|beim|aus|für|und|oder|ist|gerne|telefon|tel\.?|e-?mail).*$/i, '').trim();
    if (s.length < 6 || s.length > 65) return null;
    return s;
  }

  function extractRecipient(text, company, emails) {
    if (text) {
      const normalized = text.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ');

      const patterns = [
        /(?:Ansprechpartner(?:in)?|Kontaktperson|Ihr(?:e)?\s+Ansprechpartner(?:in)?)[^.]{0,50}?((?:Frau|Herrn?)\s+(?:Dr\.\s+)?[A-ZÄÖÜ][a-zäöüß\-]+(?:\s+[A-ZÄÖÜ][a-zäöüß\-]+){0,2})/i,
        /(?:wenden Sie sich(?:\s+gerne)?\s+an|steht Ihnen(?:\s+gerne)?|beantwortet Ihnen(?:\s+gerne)?|richten Sie(?:\s+bitte)?\s+an|Bewerbung(?:en)?(?:\s+bitte)?\s+an)[^.]{0,55}?((?:Frau|Herrn?)\s+(?:Dr\.\s+)?[A-ZÄÖÜ][a-zäöüß\-]+(?:\s+[A-ZÄÖÜ][a-zäöüß\-]+){0,2})/i,
        /((?:Frau|Herrn?)\s+(?:Dr\.\s+)?[A-ZÄÖÜ][a-zäöüß\-]+(?:\s+[A-ZÄÖÜ][a-zäöüß\-]+){0,2})(?:\s*\([^)]{2,40}\))?(?:\s+(?:steht Ihnen|freut sich|beantwortet|hilft|Tel|Telefon|unter|Personal|Ausbildung|HR))/i,
        /z\.?\s*Hd\.?\s*((?:Frau|Herrn?)\s+(?:Dr\.\s+)?[A-ZÄÖÜ][a-zäöüß\-]+(?:\s+[A-ZÄÖÜ][a-zäöüß\-]+){0,2})/i
      ];

      for (const re of patterns) {
        const m = normalized.match(re);
        if (m && m[1]) {
          const person = cleanPersonName(m[1]);
          if (person) {
            const cleaned = person.replace(/^Herrn\b/, 'Herr');
            const deptMatch = normalized.match(/(Personalwesen|Personalabteilung|Ausbildungsleitung|HR-Team|Recruiting|Geschäftsführung|Amt\s+[A-Z0-9]+\s*[-–]\s*Personalwesen)/i);
            return deptMatch ? `${cleaned} (${deptMatch[1]})` : cleaned;
          }
        }
      }

      const deptOnly = normalized.match(/(Amt\s+[A-Z0-9]+\s*[-–]\s*Personalwesen|Personalabteilung|Ausbildungsleitung|Personalwesen|Recruiting-Team|HR-Abteilung|Geschäftsleitung)/i);
      if (deptOnly) {
        return `${deptOnly[1]} — ${company || ''}`.replace(/\s+—\s*$/, '');
      }
    }

    if (emails && emails.length > 0) {
      for (const em of emails) {
        const local = em.split('@')[0];
        if (!PRIORITY_EMAIL_RE.test(local) && /^[a-zäöü]+\.[a-zäöü\-]+$/i.test(local)) {
          const parts = local.split('.').map(p => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase());
          if (parts[0].length >= 2 && parts[1].length >= 2) {
            return `${parts.join(' ')} (HR)`;
          }
        }
      }
    }

    return null;
  }

  function extractPhone(text) {
    if (!text) return null;
    const m = text.match(/(?:Tel(?:efon)?\.?|Telefonnummer|Fon|Mobil|Rückfragen)[^0-9+]{0,25}((?:\+49|0049|0)[0-9][0-9\s\/\-().]{6,18}[0-9])/i);
    return m && m[1] ? m[1].replace(/\s+/g, ' ').trim() : null;
  }

  function extractDeadline(text) {
    if (!text) return null;
    const m = text.match(/(?:bis\s+(?:spätestens|zum)|Bewerbungsfrist(?:\s*:|\s+ist)?|Einsendeschluss(?:\s*:)?)\s*(?:den\s+)?(\d{1,2}\.\d{1,2}\.\d{2,4}|\d{1,2}\.\s*(?:Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s*\d{4})/i);
    return m ? m[1].trim() : null;
  }

  function extractGermanInfo(text) {
    if (!text) return { label: null, code: null };
    const lvl = text.match(/(?:Deutsch(?:kenntnisse)?|Sprachniveau|Zertifikat\s+Deutsch)[^.\n]{0,30}\b(A2|B1|B2|C1|C2)\b/i)
      || text.match(/\b(A2|B1|B2|C1|C2)\b[^.\n]{0,25}(?:Deutsch|Sprach)/i);
    if (lvl) {
      const code = lvl[1].toUpperCase();
      return { label: `Deutsch ${code}`, code };
    }
    if (/sehr\s+gute\s+Deutschkenntnisse/i.test(text)) return { label: 'Deutsch C1 / sehr gut', code: 'C1' };
    if (/gute\s+Deutschkenntnisse/i.test(text)) return { label: 'Deutsch B2 / gut', code: 'B2' };
    if (/fließend(?:e|es)?\s+Deutsch/i.test(text)) return { label: 'Deutsch C1', code: 'C1' };
    return { label: null, code: null };
  }

  function extractEnglishInfo(text) {
    if (!text) return { required: false, label: null };
    const lvl = text.match(/(?:Englisch(?:kenntnisse)?|English)[^.\n]{0,28}\b(A2|B1|B2|C1|C2)\b/i)
      || text.match(/\b(B1|B2|C1|C2)\b[^.\n]{0,22}(?:Englisch|English)/i);
    if (lvl) {
      return { required: true, label: `English ${lvl[1].toUpperCase()}` };
    }
    if (/(?:gute|sehr gute|sichere|grundlegende|fließende|solide)\s+Englischkenntnisse|(?:Fächern|Noten)[^.\n]{0,40}Englisch|Englisch\s+in\s+Wort\s+und\s+Schrift/i.test(text)) {
      return { required: true, label: 'English' };
    }
    return { required: false, label: null };
  }

  function detectDualesStudium(obj, title) {
    if (obj && String(obj.ausbildungsart || '').toUpperCase() === 'DUALES_STUDIUM') return true;
    const t = String(title || (obj && obj.stellenangebotsTitel) || '');
    return /\b(duales?\s+studium|dualer?\s+studiengang|bachelor\s+of|b\.?\s?sc\.?|b\.?\s?a\.?|b\.?\s?eng\.?)\b/i.test(t);
  }

  const DE_MONTHS = {
    januar: 1, februar: 2, märz: 3, maerz: 3, april: 4, mai: 5, juni: 6,
    juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12
  };

  function parseFlexibleDate(str) {
    if (!str) return null;
    const s = String(str).trim();
    const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    const dmy = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/);
    if (dmy) {
      let y = Number(dmy[3]);
      if (y < 100) y += 2000;
      return Date.UTC(y, Number(dmy[2]) - 1, Number(dmy[1]));
    }
    const named = s.match(/^(\d{1,2})\.\s*([a-zäöü]+)\s*(\d{4})$/i);
    if (named) {
      const m = DE_MONTHS[named[2].toLowerCase()];
      if (m) return Date.UTC(Number(named[3]), m - 1, Number(named[1]));
    }
    return null;
  }

  function checkVacancyValidity(vacancy) {
    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const c = vacancy.contact || {};

    if (c.deadline) {
      const dlUtc = parseFlexibleDate(c.deadline);
      if (dlUtc && dlUtc < todayUtc) {
        return { isSuspicious: true, reasonKey: 'warnPastDeadline', reasonVars: { date: c.deadline } };
      }
    }

    if (vacancy.startDate) {
      const startUtc = parseFlexibleDate(vacancy.startDate);
      if (startUtc && startUtc < todayUtc - 21 * 86400000) {
        return { isSuspicious: true, reasonKey: 'warnPastStart', reasonVars: { date: formatDateDE(vacancy.startDate) } };
      }
    }

    const title = String(vacancy.title || '');
    const yearMatches = title.match(/\b(20\d{2})\b/g);
    if (yearMatches && yearMatches.length > 0) {
      const years = yearMatches.map(Number);
      const maxYear = Math.max(...years);
      if (maxYear < currentYear || (maxYear === currentYear && currentMonth >= 11)) {
        return { isSuspicious: true, reasonKey: 'warnPastYear', reasonVars: { year: maxYear } };
      }
    }

    if (vacancy.publishedDate) {
      const pubUtc = parseFlexibleDate(vacancy.publishedDate);
      const updUtc = vacancy.updatedDate ? parseFlexibleDate(vacancy.updatedDate) : pubUtc;
      if (pubUtc) {
        const ageDays = Math.round((todayUtc - pubUtc) / 86400000);
        const updAgeDays = updUtc ? Math.round((todayUtc - updUtc) / 86400000) : ageDays;
        if (ageDays > 150 && updAgeDays > 120) {
          return { isSuspicious: true, reasonKey: 'warnStale', reasonVars: { days: ageDays } };
        }
      }
    }

    return { isSuspicious: false, reasonKey: null, reasonVars: null };
  }

  function extractBenefitTokens(text, job) {
    const tokens = [];
    const t = text || '';
    const vac = t.match(/(\d{2})\s*Tage\s*Urlaub/i);
    if (vac) tokens.push({ key: 'vacation', n: vac[1] });
    if (/Übernahme/i.test(t)) tokens.push({ key: 'uebernahme' });
    if (/Deutschlandticket|Jobticket|BVG|ÖPNV|Fahrtkosten/i.test(t)) tokens.push({ key: 'ticket' });
    if (/JobRad|Dienstrad/i.test(t)) tokens.push({ key: 'jobrad' });
    if (/Homeoffice|mobiles Arbeiten/i.test(t) || (job && job.homeofficemoeglich)) tokens.push({ key: 'homeoffice' });
    if (/Gleitzeit|flexible\s+Arbeitszeit/i.test(t)) tokens.push({ key: 'flex' });
    if (/Unterkunft|Wohnung|Personalzimmer|Wohnheim/i.test(t)) tokens.push({ key: 'housing' });
    if (/Weihnachtsgeld|Urlaubsgeld|Tarif|TVAöD|TVöD/i.test(t)) tokens.push({ key: 'tarif' });
    return tokens.slice(0, 4);
  }

  function detectCompanyTypeKey(company, desc) {
    const c = String(company || '');
    const blob = `${c} ${String(desc || '').slice(0, 600)}`;
    if (/(Stadtverwaltung|Stadt\s+|Landeshauptstadt|Gemeinde|Landkreis|Bezirk|Bundesamt|Ministerium|Behörde|Polizei|Gebietskörperschaft|Öffentlicher Dienst|TVAöD|TVöD)/i.test(blob)) return 'public';
    if (/(Klinikum|Krankenhaus|Senioren|Pflege|Medizin|Arztpraxis|Zahnarzt|MVZ|Apotheke|Gesundheits|Charité|Vivantes|Helios|Asklepios|Diakonie)/i.test(c)) return 'medical';
    if (/(Hotel|Resort|Gastronomie|Restaurant|Catering|Brauhaus|Bäckerei|Konditorei)/i.test(c)) return 'hotel';
    if (/(Autohaus|Automobile|KFZ|Fahrzeug|Mercedes|BMW|Volkswagen|Audi|Porsche|Bosch Car)/i.test(c)) return 'auto';
    if (/(Universität|Hochschule|Institut|Akademie|MPI|Max-Planck|Fraunhofer|Schule|Forschung)/i.test(c)) return 'research';
    if (/(gGmbH|e\.?\s*V\.|Stiftung|Caritas|DRK|AWO|Rotes Kreuz|Johanniter|Malteser|Gewerkschaft)/i.test(c)) return 'nonprofit';
    if (/\b(AG|SE|KGaA)\b/.test(c)) return 'ag';
    if (/(Meisterbetrieb|Handwerk|Zimmerei|Tischlerei|Schreinerei|Malerei|Elektro\s+|Sanitär|Heizung|Dachdecker)/i.test(c)) return 'handwerk';
    if (/\b(GmbH|UG|KG|OHG)\b/i.test(c)) return 'gmbh';
    return 'company';
  }

  function extractCompanyWebsite(desc, emails) {
    if (desc) {
      const urls = desc.match(/https?:\/\/[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}(?:\/[^\s),;"'<>]*)?/g) || [];
      for (let u of urls) {
        u = u.replace(/[.,;:!?)]+$/, '');
        if (/(datenschutz|privacy|arbeitsagentur\.de|ausbildung\.de|studyflix\.de|azubiyo\.de|azubi\.de|stepstone\.de|indeed\.|instagram\.|facebook\.|linkedin\.|xing\.|youtube\.|tiktok\.)/i.test(u)) continue;
        try {
          const parsed = new URL(u);
          return `${parsed.protocol}//${parsed.hostname}`;
        } catch (e) {}
      }
      const wwwMatch = desc.match(/\b(www\.[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})\b/i);
      if (wwwMatch && !/(arbeitsagentur|ausbildung\.de|studyflix|azubiyo|stepstone|indeed)/i.test(wwwMatch[1])) {
        return `https://${wwwMatch[1].toLowerCase()}`;
      }
    }

    if (emails && emails.length > 0) {
      for (const em of emails) {
        const dom = em.split('@')[1];
        if (dom && !FREEMAIL_DOMAINS.has(dom.toLowerCase())) {
          return `https://${dom.toLowerCase()}`;
        }
      }
    }
    return null;
  }

  function extractCompanySize(desc) {
    if (!desc) return null;
    const m = desc.match(/(?:über|mehr als|rund|ca\.?|etwa|knapp)?\s*(\d{1,3}(?:[.\s]\d{3})*|\d{2,5})\+?\s*(?:Mitarbeiter(?:innen)?|Mitarbeitende|Beschäftigte|Kolleg(?:innen)?|Angestellte)/i);
    if (m && m[1]) {
      const num = m[1].replace(/\s+/g, '');
      if (num.length <= 7 && Number(num.replace(/\./g, '')) >= 5) {
        return num;
      }
    }
    return null;
  }

  function extractCompanyAbout(desc, company) {
    if (!desc || desc.length < 40) return null;
    const cleaned = cleanDescText(desc);

    const introMatch = cleaned.match(/(?:^|[\s.!?:])(?:Über uns|Das sind wir|Wer wir sind|Unser Unternehmen|Über das Unternehmen|Wir über uns)\s*[:\-–]?\s+([A-ZÄÖÜ][^]{30,320})/);
    if (introMatch && introMatch[1]) {
      const block = introMatch[1].split(/(?:Das bieten wir|Deine Aufgaben|Ihre Aufgaben|Das erwartet|Das bringst|Was wir bieten|Was dich erwartet|Bewerbungsunterlagen)/i)[0].trim();
      const sents = block.split(/(?<=[.!?])\s+/).filter(s => s.length >= 25 && /^[A-ZÄÖÜ0-9]/.test(s) && !/(Datenschutz|m\/w\/d\s*$)/i.test(s));
      if (sents.length > 0) {
        const joined = sents.slice(0, 2).join(' ');
        return joined.length > 210 ? joined.slice(0, 207).trim() + '…' : joined;
      }
    }

    const sentences = cleaned.split(/(?<=[.!?])\s+/);
    const companyShort = String(company || '').split(/\s+/)[0] || '';
    const aboutSent = sentences.find(s => {
      if (s.length < 35 || s.length > 230) return false;
      if (/(Datenschutz|schwerbehinderte|Bewerbungsunterlagen|Bitte senden Sie|Rückumschlag)/i.test(s)) return false;
      return /\b(Wir sind|Unser Unternehmen|Unsere Klinik|Als\s+(?:führend|modern|mittelständ|tradition|innovativ|familiengeführ)|gehört zu|beschäftigt|mit\s+(?:über|rund|ca\.)\s*\d+\s*Mitarbeit|Standorte)/i.test(s)
        || (companyShort.length >= 4 && s.includes(companyShort) && /(ist ein|bietet|steht für|zählt zu|gehört)/i.test(s));
    });

    if (aboutSent) {
      return aboutSent.length > 200 ? aboutSent.slice(0, 197).trim() + '…' : aboutSent;
    }
    return null;
  }

  function extractCompanyInfo(desc, detailObj, baseJob, emails) {
    const company = (detailObj && detailObj.firma) || (baseJob && baseJob.company) || '';
    return {
      typeKey: detectCompanyTypeKey(company, desc),
      size: extractCompanySize(desc),
      about: extractCompanyAbout(desc, company),
      website: extractCompanyWebsite(desc, emails),
      kununuUrl: company ? `https://www.kununu.com/de/search?q=${encodeURIComponent(company)}` : null
    };
  }

  function extractDescSnippet(text) {
    if (!text || text.length <= 40) return '';
    const cleaned = cleanDescText(text).replace(/Stellenausschreibung\s*/i, '').trim();
    const sentences = cleaned.split(/(?<=[.!?])\s+/).filter(s => {
      if (s.length < 35 || s.length > 240) return false;
      if (/(Datenschutz|schwerbehinderte|Rückumschlag|Kosten,\s*die\s*mit|Bewerbungsunterlagen|m\/w\/d\s*$)/i.test(s)) return false;
      return true;
    });
    const best = sentences.find(s => /(bieten|erwartet|lernst|lernen|Ausbildung|Aufgaben|Team|Praxis|Berufsschule)/i.test(s)) || sentences[0];
    if (!best) return '';
    return best.length > 185 ? best.slice(0, 182).trim() + '…' : best;
  }

  function formatLocalizedSummary(vacancy) {
    const I = window.AusbildungI18n;
    const c = vacancy.contact || {};
    const parts = [];

    if (vacancy.salary1) {
      const s1 = I ? I.formatNumber(vacancy.salary1) : Math.round(vacancy.salary1);
      const s3 = vacancy.salary3 ? ` – ${I ? I.formatNumber(vacancy.salary3) : Math.round(vacancy.salary3)}` : '';
      const perM = I ? I.t('perMonth') : '/мес';
      parts.push(`${I ? I.t('summarySalary') : 'Зарплата'}: ${s1}${s3} €${perM}.`);
    }

    const degLabel = getLocalizedDegree(c.degreeCode);
    if (degLabel && c.degreeCode && c.degreeCode !== 'KEINE_ANGABE' && c.degreeCode !== 'NICHT_RELEVANT') {
      parts.push(`${I ? I.t('summaryEducation') : 'Образование'}: ${degLabel}.`);
    }

    if (c.germanLevel) {
      parts.push(`${I ? I.t('summaryLang') : 'Язык'}: ${c.germanLevel}.`);
    }

    if (c.descSnippet) {
      parts.push(c.descSnippet);
    } else if (c.shortSummary) {
      parts.push(c.shortSummary);
    }

    if (parts.length === 0) {
      const prof = vacancy.profession || vacancy.title || 'Ausbildung';
      const cityPart = vacancy.city ? ` (${vacancy.city})` : '';
      return I
        ? I.t('summaryFallback', { prof, company: vacancy.company || '', city: cityPart })
        : `Дуальное обучение «${prof}» в компании ${vacancy.company || ''}${cityPart}.`;
    }

    return parts.join(' ');
  }

  function getLocalizedDegree(code) {
    if (!code) return null;
    const I = window.AusbildungI18n;
    const map = I && I.dict().degrees ? I.dict().degrees : {};
    return map[code] || null;
  }

  function getLocalizedBenefits(tokens) {
    if (!Array.isArray(tokens)) return [];
    const I = window.AusbildungI18n;
    const map = I && I.dict().benefits ? I.dict().benefits : {};
    return tokens.map(item => {
      if (typeof item === 'string') return item;
      const tpl = map[item.key] || item.key;
      return item.n ? tpl.replace('{n}', String(item.n)) : tpl;
    });
  }

  function getLocalizedCompanyType(typeKey) {
    const I = window.AusbildungI18n;
    const map = I && I.dict().companyTypes ? I.dict().companyTypes : {};
    return map[typeKey || 'company'] || map.company || 'Ausbildungsbetrieb';
  }

  function extractFromDetails(detailObj, baseJob) {
    const desc = (detailObj && (detailObj.stellenangebotsBeschreibung || detailObj.description)) || '';
    const company = (detailObj && detailObj.firma) || (baseJob && baseJob.company) || '';

    const emails = extractEmails(desc);
    if (detailObj && detailObj.bewerbung && detailObj.bewerbung.email) {
      const se = detailObj.bewerbung.email.trim();
      if (se && !emails.some(e => e.toLowerCase() === se.toLowerCase())) {
        emails.unshift(se);
      }
    }

    const recipient = extractRecipient(desc, company, emails);
    const phone = extractPhone(desc);
    const deadline = extractDeadline(desc);
    const germanInfo = extractGermanInfo(desc);
    const englishInfo = extractEnglishInfo(desc);
    const degreeCode = (detailObj && detailObj.geforderterBildungsabschluss) || null;
    const benefitTokens = extractBenefitTokens(desc, detailObj || baseJob);
    const companyInfo = extractCompanyInfo(desc, detailObj, baseJob, emails);
    const descSnippet = extractDescSnippet(desc);

    const loc = detailObj && detailObj.stellenlokationen && detailObj.stellenlokationen[0];
    const street = loc && loc.adresse ? loc.adresse.strasse || null : null;
    const lat = loc && typeof loc.breite === 'number' ? loc.breite : null;
    const lng = loc && typeof loc.laenge === 'number' ? loc.laenge : null;

    return {
      emails,
      primaryEmail: emails[0] || null,
      recipient,
      phone,
      deadline,
      germanLevel: germanInfo.label,
      germanCode: germanInfo.code,
      englishRequired: englishInfo.required,
      englishLabel: englishInfo.label,
      degreeCode,
      benefitTokens,
      companyInfo,
      descSnippet,
      street,
      lat,
      lng,
      fullDescription: desc,
      applyUrl: (detailObj && (detailObj.externeURL || detailObj.bewerbungsUrl)) || (baseJob && baseJob.url) || null
    };
  }

  function buildBewerbungTemplate(vacancy) {
    const c = vacancy.contact || {};
    const recipient = c.recipient || '';
    let greeting = 'Sehr geehrte Damen und Herren,';

    const frau = recipient.match(/Frau\s+([A-ZÄÖÜ][a-zäöüß\-]+(?:\s+[A-ZÄÖÜ][a-zäöüß\-]+)?)/);
    const herr = recipient.match(/Herr\s+([A-ZÄÖÜ][a-zäöüß\-]+(?:\s+[A-ZÄÖÜ][a-zäöüß\-]+)?)/);

    if (frau) {
      const last = frau[1].split(' ').pop();
      greeting = `Sehr geehrte Frau ${last},`;
    } else if (herr) {
      const last = herr[1].split(' ').pop();
      greeting = `Sehr geehrter Herr ${last},`;
    }

    const startText = vacancy.startDate ? ` ab ${formatDateDE(vacancy.startDate)}` : '';
    const refPart = vacancy.refnr && !String(vacancy.refnr).startsWith('demo-') ? ` (Ref.-Nr.: ${vacancy.refnr})` : '';
    const subject = `Bewerbung um einen Ausbildungsplatz: ${vacancy.title}${refPart}`;

    const cleanTitle = String(vacancy.title || 'Ausbildung').trim();
    const startsWithAusb = /^ausbildung/i.test(cleanTitle);
    const positionPhrase = startsWithAusb
      ? `für die Stelle „${cleanTitle}“`
      : `für die Ausbildung als „${cleanTitle}“`;

    const body = `${greeting}

mit großem Interesse habe ich Ihre Stellenausschreibung ${positionPhrase} bei ${vacancy.company} gelesen und bewerbe mich hiermit um einen Ausbildungsplatz${startText}.

Die Kombination aus praktischer Arbeit im Betrieb und fundierter Theorie begeistert mich sehr. Ich bin motiviert, zuverlässig, lernbereit und freue mich darauf, Ihr Team tatkräftig zu unterstützen.

Im Anhang sende ich Ihnen meine vollständigen Bewerbungsunterlagen (Anschreiben, Lebenslauf und Zeugnisse) als PDF-Datei.

Über eine Einladung zu einem persönlichen Vorstellungsgespräch freue ich mich sehr.

Mit freundlichen Grüßen

[Ihr Vor- und Nachname]
[Ihre Telefonnummer]
[Ihre Stadt]`;

    return {
      to: c.primaryEmail || '',
      subject,
      body,
      mailtoUrl: c.primaryEmail
        ? `mailto:${encodeURIComponent(c.primaryEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        : null
    };
  }

  function formatDateDE(iso) {
    if (!iso) return '';
    const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
  }

  window.AusbildungExtractor = {
    detectSourcePortal,
    detectDualesStudium,
    checkVacancyValidity,
    extractEmails,
    extractRecipient,
    extractCompanyInfo,
    extractFromDetails,
    formatLocalizedSummary,
    getLocalizedDegree,
    getLocalizedBenefits,
    getLocalizedCompanyType,
    buildBewerbungTemplate,
    formatDateDE
  };
})();
