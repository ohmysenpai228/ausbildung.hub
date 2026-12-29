const BA_HEADERS = {
  'X-API-Key': 'jobboerse-jobsuche',
  'Accept': 'application/json',
  'User-Agent': 'Jobsuche/2.9.2'
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

const IGNORED_EMAIL_RE = /(example\.|sentry|wixpress|noreply|no-reply|datenschutz|privacy|info@ausbildung\.de|support@studyflix|kontakt@azubiyo|info@azubi\.de)/i;

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS, ...extraHeaders }
  });
}

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function normalizeBaWo(rawWo) {
  if (!rawWo) return '';
  const s = String(rawWo).trim();
  const plzMatch = s.match(/\b(\d{5})\b/);
  if (plzMatch) return plzMatch[1];
  return s.replace(/\s*\/\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

function normCityToken(str) {
  return String(str || '').toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const { pathname, searchParams: params } = url;

    try {
      if (pathname === '/api/health') {
        return jsonResponse({ ok: true, mode: 'live' });
      }

      if (pathname === '/api/search') {
        const q = new URLSearchParams();
        q.set('angebotsart', '4');
        q.set('page', params.get('page') || '1');
        q.set('size', params.get('size') || '20');
        const was = (params.get('was') || '').trim();
        const wo = normalizeBaWo(params.get('wo') || '');
        const umkreis = (params.get('umkreis') || '').trim();
        if (was) q.set('was', was);
        if (wo) {
          q.set('wo', wo);
          if (/^\d+$/.test(umkreis) && Number(umkreis) > 0) q.set('umkreis', umkreis);
        }
        const upstream = await fetch(`https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs?${q.toString()}`, {
          headers: BA_HEADERS
        });
        return jsonResponse(await upstream.text(), upstream.status);
      }

      if (pathname === '/api/details') {
        const refnr = (params.get('refnr') || '').trim();
        if (!refnr) return jsonResponse({ error: 'Missing refnr' }, 400);
        const b64 = toBase64Utf8(refnr);
        const upstream = await fetch(`https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v4/jobdetails/${b64}`, {
          headers: BA_HEADERS
        });
        return jsonResponse(await upstream.text(), upstream.status);
      }

      if (pathname === '/api/details-batch') {
        const refs = (params.get('refs') || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 15);
        const items = {};
        await Promise.allSettled(refs.map(async ref => {
          const b64 = toBase64Utf8(ref);
          const r = await fetch(`https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v4/jobdetails/${b64}`, {
            headers: BA_HEADERS
          });
          if (r.ok) items[ref] = await r.json();
        }));
        return jsonResponse({ items });
      }

      if (pathname === '/api/arbeitnow') {
        const upstream = await fetch('https://www.arbeitnow.com/api/job-board-api', {
          headers: { 'Accept': 'application/json' }
        });
        return jsonResponse(upstream.ok ? await upstream.text() : '{"data":[]}');
      }

      if (pathname === '/api/suggest-city') {
        const q = (params.get('q') || '').trim();
        if (q.length < 2) return jsonResponse([]);
        const isPlz = /^\d{2,5}$/.test(q);
        const firstTok = q.split(/[\s/\-(),]+/).filter(Boolean)[0] || q;
        const target = isPlz
          ? `https://openplzapi.org/de/Localities?postalCode=${encodeURIComponent('^' + q)}&page=1&pageSize=15`
          : `https://openplzapi.org/de/Localities?name=${encodeURIComponent('^' + firstTok)}&page=1&pageSize=40`;
        const upstream = await fetch(target, { headers: { 'Accept': 'application/json' } });
        if (!upstream.ok) return jsonResponse([]);
        const list = await upstream.json();
        const tokens = normCityToken(q).split(/[\s/\-(),]+/).filter(Boolean);
        const filtered = (Array.isArray(list) ? list : []).filter(item => {
          const blob = normCityToken(`${item.name || ''} ${(item.municipality && item.municipality.name) || ''} ${(item.district && item.district.name) || ''} ${(item.federalState && item.federalState.name) || ''} ${item.postalCode || ''}`);
          return tokens.every(tk => blob.includes(tk));
        }).slice(0, 15);
        return jsonResponse(filtered);
      }

      if (pathname === '/api/extract') {
        const targetUrl = (params.get('url') || '').trim();
        if (!targetUrl) return jsonResponse({ ok: false, emails: [], text: '' }, 400);
        const parsed = new URL(targetUrl);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          return jsonResponse({ ok: false, emails: [], text: '' }, 400);
        }
        const upstream = await fetch(parsed.toString(), {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36' }
        });
        if (!upstream.ok) return jsonResponse({ ok: false, emails: [], text: '' });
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
        for (const m of html.matchAll(/mailto:([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/g)) addEmail(m[1]);
        const text = html.replace(/<(script|style|noscript|svg)[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        for (const m of text.matchAll(/\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b/g)) addEmail(m[0]);

        return jsonResponse({ ok: true, emails, text: text.slice(0, 4000) });
      }

      return jsonResponse({ error: 'Not found' }, 404);
    } catch (e) {
      return jsonResponse({ error: 'Upstream error' }, 502);
    }
  }
};
