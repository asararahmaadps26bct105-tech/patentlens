/* PatentLens server: serves the app and a small proxy that retrieves patent claims.
   No npm packages needed (Node 18+). The browser never talks to Google Patents directly,
   so CORS is not an issue, and any future API keys stay here in server-side code. */
const http = require('http'), fs = require('fs'), path = require('path');

try { // minimal .env loader (no dependency)
  fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(l => {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  });
} catch (e) { /* no .env is fine */ }

const PORT = process.env.PORT || 3000, PUB = path.join(__dirname, 'public');
const UA = 'Mozilla/5.0 (compatible; PatentLens/1.1; educational use)';

const ERR = {
  INVALID_NUMBER: [400, 'Invalid patent number', 'That does not look like a patent publication number. Try a format like US7654321B2, US20240012345A1, EP1234567B1 or WO2020123456A1.'],
  UNSUPPORTED_URL: [400, 'Unsupported link', 'Only Google Patents links are supported, for example https://patents.google.com/patent/US7654321B2/en. You can also type the publication number.'],
  NOT_FOUND: [404, 'Patent record not found', 'No record was found for that number. Check the digits and the kind code (A1, B2…), or try the number without the kind code.'],
  NO_CLAIMS: [422, 'No claims found', 'The record was found but its claims could not be extracted. Some records have no machine-readable claims.'],
  BLOCKED: [429, 'Source is limiting requests', 'The patent source is temporarily refusing automated requests. Wait a minute and try again, or use the manual options.'],
  TIMEOUT: [504, 'The source took too long', 'The patent source did not answer in time. Please try again.'],
  UPSTREAM: [502, 'Could not reach the patent source', 'The server could not retrieve the record right now. Check your internet connection or try again later.'],
  RATE: [429, 'Too many requests', 'Please slow down and try again in a minute.']
};
const fail = code => ({ ok: false, code, message: ERR[code][2], title: ERR[code][1] });

/* ---------- input handling ---------- */
function normalize(q) {
  q = String(q || '').trim();
  if (!q) return { err: 'INVALID_NUMBER' };
  if (/^https?:\/\//i.test(q)) {
    let u; try { u = new URL(q); } catch (e) { return { err: 'UNSUPPORTED_URL' }; }
    if (u.hostname !== 'patents.google.com') return { err: 'UNSUPPORTED_URL' }; // also blocks SSRF
    const m = u.pathname.match(/^\/patent\/([A-Za-z0-9]+)/);
    if (!m) return { err: 'UNSUPPORTED_URL' };
    q = m[1];
  }
  const n = q.replace(/[\s,\/.\-]/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{5,15}([A-Z]\d?)?$/.test(n)) return { err: 'INVALID_NUMBER' };
  return { num: n };
}

/* ---------- HTML parsing (no dependencies) ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function dec(s) {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') { try { return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)); } catch (x) { return m; } }
    return ENT[e.toLowerCase()] !== undefined ? ENT[e.toLowerCase()] : m;
  });
}
const txt = h => dec(h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
function meta(h, n) {
  const a = h.match(new RegExp('<meta[^>]+name="' + n + '"[^>]+content="([^"]*)"', 'i')) || h.match(new RegExp('<meta[^>]+content="([^"]*)"[^>]+name="' + n + '"', 'i'));
  return a ? dec(a[1]).trim() : '';
}
function scrape(html, num) {
  let title = meta(html, 'DC.title');
  if (!title) { const t = html.match(/<span[^>]+itemprop="title"[^>]*>([\s\S]*?)<\/span>/i); if (t) title = txt(t[1]); }
  if (!title) { const t = html.match(/<title>([\s\S]*?)<\/title>/i); if (t) title = txt(t[1]).split(' - ')[1] || ''; }
  let abstract = '';
  const as = html.match(/<section[^>]+itemprop="abstract"[\s\S]*?<\/section>/i);
  if (as) abstract = txt(as[0]).replace(/^Abstract\s*/i, '');
  if (!abstract) abstract = meta(html, 'DC.description');
  const claims = [], cs = html.match(/<section[^>]+itemprop="claims"[\s\S]*?<\/section>/i);
  if (cs) {
    const body = cs[0], re = /<div[^>]*\bid="CLM-0*(\d+)"[^>]*>/gi, pos = []; let m;
    while ((m = re.exec(body))) pos.push({ n: +m[1], s: m.index + m[0].length, e: m.index, tag: m[0] });
    pos.forEach((p, i) => {
      const t = txt(body.slice(p.s, i + 1 < pos.length ? pos[i + 1].e : body.length)).replace(/^\d+\s*[.)]\s*/, '');
      if (t.length > 3 && !claims.some(c => c.n === p.n)) claims.push({ n: p.n, text: t, dependent: /claim-dependent/.test(p.tag) });
    });
  }
  return { number: num, title, abstract, claims };
}

/* ---------- retrieval with cache and basic rate limit ---------- */
const cache = new Map(), hits = new Map();
async function getPatent(num) {
  const c = cache.get(num); if (c && Date.now() - c.t < 6e5) return c.v;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000); let r;
  try {
    r = await fetch('https://patents.google.com/patent/' + num + '/en', { headers: { 'user-agent': UA, accept: 'text/html', 'accept-language': 'en' }, redirect: 'follow', signal: ctl.signal });
  } catch (e) { throw e.name === 'AbortError' ? 'TIMEOUT' : 'UPSTREAM'; } finally { clearTimeout(to); }
  if (r.status === 404) throw 'NOT_FOUND';
  if ([403, 429, 503].includes(r.status)) throw 'BLOCKED';
  if (!r.ok) throw 'UPSTREAM';
  const v = scrape(await r.text(), num);
  if (!v.claims.length) { if (!v.title) throw 'NOT_FOUND'; throw 'NO_CLAIMS'; }
  v.claims.sort((a, b) => a.n - b.n);
  v.url = 'https://patents.google.com/patent/' + num + '/en'; v.source = 'Google Patents';
  cache.set(num, { t: Date.now(), v }); return v;
}
function limited(ip) {
  const now = Date.now(), a = (hits.get(ip) || []).filter(t => now - t < 6e4); a.push(now); hits.set(ip, a); return a.length > 20;
}

/* ---------- server ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
function json(res, code, o) { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(JSON.stringify(o)); }
const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    if (u.pathname === '/api/health') return json(res, 200, { ok: true });
    if (u.pathname === '/api/patent') {
      if (limited(req.socket.remoteAddress)) return json(res, 429, fail('RATE'));
      const n = normalize(u.searchParams.get('q'));
      if (n.err) return json(res, ERR[n.err][0], fail(n.err));
      try { return json(res, 200, Object.assign({ ok: true }, await getPatent(n.num))); }
      catch (e) { const code = ERR[e] ? e : 'UPSTREAM'; return json(res, ERR[code][0], fail(code)); }
    }
    let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html';
    const f = path.normalize(path.join(PUB, p));
    if (!f.startsWith(PUB)) { res.writeHead(403); return res.end('Forbidden'); }
    fs.readFile(f, (err, d) => {
      if (err) { res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'x-content-type-options': 'nosniff' }); res.end(d);
    });
  } catch (e) { json(res, 500, fail('UPSTREAM')); }
});
if (require.main === module) server.listen(PORT, () => console.log('PatentLens running at http://localhost:' + PORT));
module.exports = { normalize, scrape, server };
