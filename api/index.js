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

function getRouteInfo(req) {
  const url = new URL(req.url, 'http://localhost');
  const params = url.searchParams;
  const fromQuery = (params.get('__route') || '').replace(/^\/+/, '').trim();
  const fromPath = url.pathname.replace(/^\/api\/?/, '').replace(/^index(\.js)?$/, '').replace(/^\/+/, '').trim();
  return { route: fromQuery || fromPath, params };
}

function isBlockedHost(hostname) {
  return /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0|\[::1\])/i.test(hostname);
}

module.exports = async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const { route, params } = getRouteInfo(req);

  try {
    if (route === 'health' || route === '') {
      res.status(200).json({ ok: true, mode: 'live' });
      return;
    }

    if (route === 'search') {
      const q = new URLSearchParams();
      q.set('angebotsart', '4');
      q.set('page', params.get('page') || '1');
      q.set('size', params.get('size') || '20');
      const was = (params.get('was') || '').trim();
      const wo = (params.get('wo') || '').trim();
      const umkreis = (params.get('umkreis') || '').trim();
      if (was) q.set('was', was);
      if (wo) {
        q.set('wo', wo);
        if (/^\d+$/.test(umkreis) && Number(umkreis) > 0) q.set('umkreis', umkreis);
      }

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
      const target = /^\d{2,5}$/.test(q)
        ? `https://openplzapi.org/de/Localities?postalCode=${encodeURIComponent('^' + q)}&page=1&pageSize=10`
        : `https://openplzapi.org/de/Localities?name=${encodeURIComponent('^' + q)}&page=1&pageSize=10`;
      const upstream = await fetch(target, { headers: { 'Accept': 'application/json' } });
      const text = await upstream.text();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 's-maxage=3600');
      res.status(200).send(upstream.ok ? text : '[]');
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

    res.status(404).json({ error: 'Not found' });
  } catch (err) {
    res.status(502).json({ error: 'Upstream error' });
  }
};
