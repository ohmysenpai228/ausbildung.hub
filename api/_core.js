const BA_HEADERS = {
  'X-API-Key': 'jobboerse-jobsuche',
  'Accept': 'application/json',
  'User-Agent': 'Jobsuche/2.9.2'
};

const IGNORED_EMAIL_RE = /(example\.|sentry|wixpress|noreply|no-reply|datenschutz|privacy|info@ausbildung\.de|support@studyflix|kontakt@azubiyo|info@azubi\.de)/i;

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function getParams(req) {
  return new URL(req.url, 'http://localhost').searchParams;
}

function isBlockedHost(hostname) {
  return /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0|\[::1\])/i.test(hostname);
}

function normalizeBaWo(rawWo) {
  if (!rawWo) return '';
  const s = String(rawWo).trim();
  const plzMatch = s.match(/\b(\d{5})\b/);
  if (plzMatch) return plzMatch[1];
  return s.replace(/\s*\/\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

function normCityToken(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss');
}

async function handleRoute(route, req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const params = getParams(req);

  try {
    if (route === 'health') {
      res.status(200).json({ ok: true, mode: 'live' });
      return;
    }

    if (route === 'search') {
      const q = new URLSearchParams();
      q.set('angebotsart', '4');
      q.set('page', params.get('page') || '1');
      q.set('size', params.get('size') || '20');
      const was = (params.get('was') || '').trim();
      const wo = normalizeBaWo(params.get('wo') || '');
      const umkreis = (params.get('umkreis') || '').trim();
      const veroeff = (params.get('veroeffentlichtseit') || '').trim();
      if (was) q.set('was', was);
      if (wo) {
        q.set('wo', wo);
        if (/^\d+$/.test(umkreis) && Number(umkreis) > 0) q.set('umkreis', umkreis);
      }
      if (/^\d+$/.test(veroeff) && Number(veroeff) > 0) q.set('veroeffentlichtseit', veroeff);

      const upstream = await fetch(`https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs?${q.toString()}`, {
        headers: BA_HEADERS
      });
      const text = await upstream.text();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=300');
      res.status(upstream.status).send(text);
      return;
    }

    if (route === 'details') {
      const refnr = (params.get('refnr') || '').trim();
      if (!refnr) {
        res.status(400).json({ error: 'Missing refnr' });
        return;
      }
      const b64 = Buffer.from(refnr, 'utf8').toString('base64');
      const upstream = await fetch(`https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v4/jobdetails/${b64}`, {
        headers: BA_HEADERS
      });
      const text = await upstream.text();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200');
      res.status(upstream.status).send(text);
      return;
    }

    if (route === 'details-batch') {
      const refsRaw = params.get('refs') || '';
      const refs = refsRaw.split(',').map(s => s.trim()).filter(Boolean).slice(0, 15);
      const items = {};

      await Promise.allSettled(refs.map(async ref => {
        const b64 = Buffer.from(ref, 'utf8').toString('base64');
        const r = await fetch(`https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v4/jobdetails/${b64}`, {
          headers: BA_HEADERS
        });
        if (r.ok) {
          items[ref] = await r.json();
        }
      }));

      res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200');
      res.status(200).json({ items });
      return;
    }

    if (route === 'arbeitnow') {
      const upstream = await fetch('https://www.arbeitnow.com/api/job-board-api', {
        headers: { 'Accept': 'application/json' }
      });
      const text = await upstream.text();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200');
      res.status(200).send(upstream.ok ? text : '{"data":[]}');
      return;
    }

    if (route === 'suggest-city') {
      const q = (params.get('q') || '').trim();
      if (q.length < 2) {
        res.status(200).json([]);
        return;
      }
      const isPlz = /^\d{2,5}$/.test(q);
      const firstToken = q.split(/[\s/\-(),]+/).filter(Boolean)[0] || q;
      const target = isPlz
        ? `https://openplzapi.org/de/Localities?postalCode=${encodeURIComponent('^' + q)}&page=1&pageSize=15`
        : `https://openplzapi.org/de/Localities?name=${encodeURIComponent('^' + firstToken)}&page=1&pageSize=40`;
      const upstream = await fetch(target, { headers: { 'Accept': 'application/json' } });
      if (!upstream.ok) {
        res.status(200).json([]);
        return;
      }
      const list = await upstream.json();
      const tokens = normCityToken(q).split(/[\s/\-(),]+/).filter(Boolean);
      const filtered = (Array.isArray(list) ? list : []).filter(item => {
        const blob = normCityToken(`${item.name || ''} ${(item.municipality && item.municipality.name) || ''} ${(item.district && item.district.name) || ''} ${(item.federalState && item.federalState.name) || ''} ${item.postalCode || ''}`);
        return tokens.every(tk => blob.includes(tk));
      }).slice(0, 15);
      res.setHeader('Cache-Control', 's-maxage=3600');
      res.status(200).json(filtered);
      return;
    }

    if (route === 'extract') {
      const targetUrl = (params.get('url') || '').trim();
      if (!targetUrl) {
        res.status(400).json({ ok: false, emails: [], text: '' });
        return;
      }
      let parsed;
      try {
        parsed = new URL(targetUrl);
      } catch (e) {
        res.status(400).json({ ok: false, emails: [], text: '' });
        return;
      }
      if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || isBlockedHost(parsed.hostname)) {
        res.status(400).json({ ok: false, emails: [], text: '' });
        return;
      }

      const upstream = await fetch(parsed.toString(), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml'
        }
      });
      if (!upstream.ok) {
        res.status(200).json({ ok: false, emails: [], text: '' });
        return;
      }
      let html = await upstream.text();
      if (html.length > 350000) html = html.slice(0, 350000);

      const emails = [];
      const seen = new Set();
      const addEmail = raw => {
        const clean = raw.trim();
        const low = clean.toLowerCase();
        if (!seen.has(low) && !IGNORED_EMAIL_RE.test(low)) {
          seen.add(low);
          emails.push(clean);
        }
      };

      for (const m of html.matchAll(/mailto:([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/g)) {
        addEmail(m[1]);
      }
      const text = html
        .replace(/<(script|style|noscript|svg)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      for (const m of text.matchAll(/\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b/g)) {
        addEmail(m[0]);
      }

      res.status(200).json({ ok: true, emails, text: text.slice(0, 4000) });
      return;
    }

    if (route === 'stats') {
      const woRaw = (params.get('wo') || '').trim();
      const wo = normalizeBaWo(woRaw);
      const umkreis = /^\d+$/.test(params.get('umkreis') || '') && Number(params.get('umkreis')) > 0 ? params.get('umkreis') : '25';
      const fetchBa = async u => {
        try {
          const r = await fetch(u, { headers: BA_HEADERS });
          return r.ok ? await r.json() : null;
        } catch (e) { return null; }
      };
      const parseFacets = d => {
        const total = (d && d.maxErgebnisse) || 0;
        const counts = (d && d.facetten && d.facetten.berufsfeld && d.facetten.berufsfeld.counts) || {};
        const arr = Object.entries(counts)
          .map(([name, count]) => ({ name, count: Number(count) || 0 }))
          .filter(x => x.count > 0);
        return {
          total,
          top: arr.slice().sort((a, b) => b.count - a.count).slice(0, 12),
          least: arr.slice().sort((a, b) => a.count - b.count).slice(0, 8)
        };
      };
      const mapLatest = d => ((d && d.ergebnisliste) || []).slice(0, 8).map(j => {
        const loc = (j.stellenlokationen && j.stellenlokationen[0] && j.stellenlokationen[0].adresse) || {};
        return {
          title: j.stellenangebotsTitel || j.hauptberuf || 'Ausbildung',
          company: j.firma || '',
          city: loc.ort || '',
          publishedDate: j.datumErsteVeroeffentlichung || '',
          refnr: j.referenznummer || '',
          url: j.externeURL || (j.referenznummer ? `https://www.arbeitsagentur.de/jobsuche/jobdetail/${encodeURIComponent(j.referenznummer)}` : ''),
          profession: j.hauptberuf || ''
        };
      });

      const base = 'https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs?angebotsart=4';
      const reqs = [
        fetchBa(`${base}&size=1`),
        fetchBa(`${base}&veroeffentlichtseit=1&size=8`),
        fetchBa(`${base}&veroeffentlichtseit=7&size=1`)
      ];
      if (wo) {
        const ew = encodeURIComponent(wo);
        reqs.push(fetchBa(`${base}&wo=${ew}&umkreis=${umkreis}&size=1`));
        reqs.push(fetchBa(`${base}&wo=${ew}&umkreis=${umkreis}&veroeffentlichtseit=1&size=8`));
      }
      const [deAll, de1d, de7d, cityAll, city1d] = await Promise.all(reqs);
      const deF = parseFacets(deAll);
      let cityObj = null;
      if (wo) {
        const cF = parseFacets(cityAll);
        cityObj = {
          name: woRaw || wo,
          total: cF.total,
          last1d: (city1d && city1d.maxErgebnisse) || 0,
          top: cF.top,
          least: cF.least,
          latest: mapLatest(city1d)
        };
      }
      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
      res.status(200).json({
        ok: true,
        germany: {
          total: deF.total,
          last1d: (de1d && de1d.maxErgebnisse) || 0,
          last7d: (de7d && de7d.maxErgebnisse) || 0,
          top: deF.top,
          least: deF.least,
          latest: mapLatest(de1d)
        },
        city: cityObj
      });
      return;
    }

    if (route === 'logo') {
      const hash = (params.get('hash') || '').trim();
      const domain = (params.get('domain') || '').trim().toLowerCase();
      if (hash) {
        try {
          const r = await fetch(`https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/ed/v1/arbeitgeberlogo/${encodeURIComponent(hash)}`, { headers: BA_HEADERS });
          const ct = r.headers.get('content-type') || '';
          if (r.ok && ct.startsWith('image/')) {
            const buf = Buffer.from(await r.arrayBuffer());
            if (buf.length > 120) {
              res.setHeader('Content-Type', ct);
              res.setHeader('Cache-Control', 's-maxage=86400');
              res.status(200).send(buf);
              return;
            }
          }
        } catch (e) {}
      }
      if (/^[a-z0-9.\-]+\.[a-z]{2,}$/.test(domain)) {
        try {
          const r = await fetch(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`);
          if (r.ok) {
            const buf = Buffer.from(await r.arrayBuffer());
            if (buf.length > 200) {
              res.setHeader('Content-Type', 'image/png');
              res.setHeader('Cache-Control', 's-maxage=86400');
              res.status(200).send(buf);
              return;
            }
          }
        } catch (e) {}
      }
      res.status(404).end();
      return;
    }

    res.status(404).json({ error: 'Not found' });
  } catch (err) {
    res.status(502).json({ error: 'Upstream error' });
  }
}

module.exports = { handleRoute };
