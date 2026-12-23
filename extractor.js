(function () {
  const IGNORED_EMAIL_RE = /(noreply|no-reply|donotreply|datenschutz|privacy|gdpr|dsgvo|example\.|sentry|wixpress|support@arbeitsagentur|info@ausbildung\.de|support@studyflix|kontakt@azubiyo|info@azubi\.de|kundenservice@stepstone)/i;

  const PRIORITY_EMAIL_RE = /(bewerb|karriere|career|ausbildung|azubi|personal|hr|recruit|jobs|talent|praktik)/i;

  const DEGREE_MAP = {
    'HAUPTSCHULABSCHLUSS': 'Базовая школа (Hauptschule)',
    'MITTLERE_REIFE_MITTLERER_BILDUNGSABSCHLUSS': 'Средняя школа (Mittlere Reife)',
    'FACHHOCHSCHULREIFE': 'Fachhochschulreife',
    'ABITUR_ALLGEMEINE_HOCHSCHULREIFE': 'Полная школа (Abitur)',
    'NICHT_RELEVANT': 'Любой / не указан',
    'KEINE_ANGABE': 'Не указан'
  };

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
          let person = cleanPersonName(m[1]).replace(/^Herrn\b/, 'Herr');
          if (person) {
            const deptMatch = normalized.match(/(Personalwesen|Personalabteilung|Ausbildungsleitung|HR-Team|Recruiting|Geschäftsführung|Amt\s+[A-Z0-9]+\s*[-–]\s*Personalwesen)/i);
            return deptMatch ? `${person} (${deptMatch[1]})` : person;
          }
        }
      }

      const deptOnly = normalized.match(/(Amt\s+[A-Z0-9]+\s*[-–]\s*Personalwesen|Personalabteilung|Ausbildungsleitung|Personalwesen|Recruiting-Team|HR-Abteilung|Geschäftsleitung)/i);
      if (deptOnly) {
        return `${deptOnly[1]} — ${company || 'Фирма'}`;
      }
    }

    if (emails && emails.length > 0) {
      for (const em of emails) {
        const local = em.split('@')[0];
        if (!PRIORITY_EMAIL_RE.test(local) && /^[a-zäöü]+\.[a-zäöü\-]+$/i.test(local)) {
          const parts = local.split('.').map(p => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase());
          if (parts[0].length >= 2 && parts[1].length >= 2) {
            return `${parts.join(' ')} (HR / Контакт)`;
          }
        }
      }
    }

    return company ? `Отдел кадров (Personalabteilung) — ${company}` : 'Отдел кадров / Ausbildungsleitung';
  }

  function extractPhone(text) {
    if (!text) return null;
    const m = text.match(/(?:Tel(?:efon)?\.?|Telefonnummer|Fon|Mobil|Rückfragen)[^0-9+]{0,25}((?:\+49|0049|0)[0-9][0-9\s\/\-().]{6,18}[0-9])/i);
    if (m && m[1]) {
      return m[1].replace(/\s+/g, ' ').trim();
    }
    return null;
  }

  function extractDeadline(text) {
    if (!text) return null;
    const m = text.match(/(?:bis\s+(?:spätestens|zum)|Bewerbungsfrist(?:\s*:|\s+ist)?|Einsendeschluss(?:\s*:)?)\s*(?:den\s+)?(\d{1,2}\.\d{1,2}\.\d{2,4}|\d{1,2}\.\s*(?:Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s*\d{4})/i);
    return m ? m[1].trim() : null;
  }

  function extractGermanLevel(text) {
    if (!text) return null;
    const lvl = text.match(/(?:Deutsch(?:kenntnisse)?|Sprachniveau|Zertifikat\s+Deutsch)[^.\n]{0,30}\b(A2|B1|B2|C1|C2)\b/i)
      || text.match(/\b(B1|B2|C1)\b[^.\n]{0,25}(?:Deutsch|Sprach)/i);
    if (lvl) return `Deutsch ${lvl[1].toUpperCase()}`;
    if (/sehr\s+gute\s+Deutschkenntnisse/i.test(text)) return 'Очень хороший немецкий';
    if (/gute\s+Deutschkenntnisse/i.test(text)) return 'Хороший немецкий';
    return null;
  }

  function extractBenefits(text, job) {
    const tags = [];
    const t = text || '';
    const vac = t.match(/(\d{2})\s*Tage\s*Urlaub/i);
    if (vac) tags.push(`${vac[1]} дн. отпуска`);
    if (/Übernahme/i.test(t)) tags.push('Шанс Übernahme');
    if (/Deutschlandticket|Jobticket|BVG|ÖPNV|Fahrtkosten/i.test(t)) tags.push('Проездной');
    if (/JobRad|Dienstrad/i.test(t)) tags.push('JobRad');
    if (/Homeoffice|mobiles Arbeiten/i.test(t) || (job && job.homeofficemoeglich)) tags.push('Homeoffice');
    if (/Gleitzeit|flexible\s+Arbeitszeit/i.test(t)) tags.push('Гибкий график');
    if (/Unterkunft|Wohnung|Personalzimmer|Wohnheim/i.test(t)) tags.push('Помощь с жильём');
    if (/Weihnachtsgeld|Urlaubsgeld|Tarif|TVAöD|TVöD/i.test(t)) tags.push('Тариф + бонусы');
    return tags.slice(0, 4);
  }

  function buildShortSummary(text, job, extracted) {
    const parts = [];
    const prof = (job && (job.hauptberuf || job.profession || job.stellenangebotsTitel || job.title)) || 'Ausbildung';
    const city = (job && job.city) || '';
    const company = (job && (job.firma || job.company)) || '';

    if (job && job.salary1) {
      const s1 = Math.round(job.salary1).toLocaleString('ru-RU');
      const s3 = job.salary3 ? ` – ${Math.round(job.salary3).toLocaleString('ru-RU')}` : '';
      parts.push(`Зарплата: ${s1}${s3} €/мес.`);
    }

    if (extracted.schoolDegree && extracted.schoolDegree !== 'Не указан' && extracted.schoolDegree !== 'Любой / не указан') {
      parts.push(`Образование: ${extracted.schoolDegree}.`);
    }

    if (extracted.germanLevel) {
      parts.push(`Язык: ${extracted.germanLevel}.`);
    }

    if (text && text.length > 40) {
      const cleaned = text
        .replace(/\\([*_~#])/g, '$1')
        .replace(/(^|\s)#+\s*/g, ' ')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\r?\n+/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/Stellenausschreibung\s*/i, '')
        .trim();

      const sentences = cleaned.split(/(?<=[.!?])\s+/).filter(s => {
        if (s.length < 35 || s.length > 240) return false;
        if (/(Datenschutz|schwerbehinderte|Rückumschlag|Kosten,\s*die\s*mit|Bewerbungsunterlagen|m\/w\/d\s*$)/i.test(s)) return false;
        return true;
      });

      const best = sentences.find(s => /(bieten|erwartet|lernst|lernen|Ausbildung|Aufgaben|Team|Praxis|Berufsschule)/i.test(s)) || sentences[0];
      if (best) {
        parts.push(best.length > 185 ? best.slice(0, 182).trim() + '…' : best);
      }
    }

    if (parts.length === 0) {
      return `Дуальное обучение «${prof}» в компании ${company || 'работодателя'}${city ? ` (${city})` : ''}. Откройте подробности или свяжитесь напрямую по контактам выше.`;
    }

    return parts.join(' ');
  }

  function extractFromDetails(detailObj, baseJob) {
    const desc = (detailObj && (detailObj.stellenangebotsBeschreibung || detailObj.description)) || '';
    const company = (detailObj && detailObj.firma) || (baseJob && baseJob.company) || 'Компания не указана';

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
    const germanLevel = extractGermanLevel(desc);
    const degreeCode = detailObj && detailObj.geforderterBildungsabschluss;
    const schoolDegree = DEGREE_MAP[degreeCode] || 'Не указан';
    const benefits = extractBenefits(desc, detailObj || baseJob);

    const street = detailObj && detailObj.stellenlokationen && detailObj.stellenlokationen[0] && detailObj.stellenlokationen[0].adresse
      ? detailObj.stellenlokationen[0].adresse.strasse || null
      : null;

    const extracted = {
      emails,
      primaryEmail: emails[0] || null,
      recipient,
      phone,
      deadline,
      germanLevel,
      schoolDegree,
      benefits,
      street,
      fullDescription: desc,
      applyUrl: (detailObj && (detailObj.externeURL || detailObj.bewerbungsUrl)) || (baseJob && baseJob.url) || null
    };

    extracted.shortSummary = buildShortSummary(desc, Object.assign({}, baseJob, {
      salary1: (detailObj && detailObj.ausbildungsverguetungJahr1) || (baseJob && baseJob.salary1),
      salary3: (detailObj && detailObj.ausbildungsverguetungJahr3) || (baseJob && baseJob.salary3),
      firma: company
    }), extracted);

    return extracted;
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
    extractEmails,
    extractRecipient,
    extractFromDetails,
    buildBewerbungTemplate,
    formatDateDE
  };
})();
