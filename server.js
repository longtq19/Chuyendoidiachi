// Phục vụ index.html và gọi Google Geocoding API thay cho trình duyệt, để khóa API không lộ ra ngoài.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');

const KEY = (process.env.GOOGLE_MAPS_API_KEY || '').trim();
const PORT = +process.env.PORT || 80;
const DAILY = process.env.GOOGLE_DAILY_LIMIT ? +process.env.GOOGLE_DAILY_LIMIT : 300; // 300/ngày < 10.000 lượt miễn phí/tháng
const PER_MIN = +process.env.GOOGLE_PER_MINUTE || 40;                                 // mỗi IP
const API = process.env.GOOGLE_GEOCODE_URL || 'https://maps.googleapis.com/maps/api/geocode/json';
const TTL = 24 * 3600e3; // Google cho lưu tạm tọa độ tối đa 30 ngày

const html = fs.readFileSync(path.join(__dirname, 'index.html'));
const gz = zlib.gzipSync(html, { level: 9 });
const etag = '"' + crypto.createHash('sha1').update(html).digest('hex') + '"';
const SAFE = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; form-action 'none'",
};

let day = '', used = 0;
const hits = new Map(), wards = new Map();
setInterval(() => hits.clear(), 60e3).unref();

class Fail extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }

function spend(ip) {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== day) { day = d; used = 0; }
  if (used >= DAILY) throw new Fail(429, 'daily_limit');
  const n = (hits.get(ip) || 0) + 1;
  if (n > PER_MIN) throw new Fail(429, 'rate_limit');
  hits.set(ip, n); used++;
}

async function geocode(address, ip) {
  spend(ip);
  const q = new URLSearchParams({ address, components: 'country:VN', region: 'vn', language: 'vi', key: KEY });
  let j;
  try {
    const r = await fetch(API + '?' + q, { signal: AbortSignal.timeout(7000) });
    j = await r.json();
  } catch (e) {
    console.error('google: không kết nối được (' + e.name + ')'); // không ghi URL vì có khóa và địa chỉ
    throw new Fail(502, 'google_unreachable');
  }
  if (j.status === 'ZERO_RESULTS') return null;
  if (j.status !== 'OK') {
    console.error('google:', j.status, String(j.error_message || '').replaceAll(KEY, '***'));
    throw new Fail(502, j.status === 'OVER_QUERY_LIMIT' || j.status === 'OVER_DAILY_LIMIT' ? 'google_quota' : 'google_error');
  }
  return j.results[0] || null;
}

const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/đ/g, 'd').replace(/y/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim();
const AREA = /^(administrative_area_level_[1-7]|locality|sublocality(_level_[1-5])?|neighborhood)$/;

async function api(body, ip) {
  const str = (v, max) => typeof v === 'string' && v.trim().length >= 3 && v.length <= max ? v.trim() : null;
  const address = str(body.address, 300);
  if (address) {
    const r = await geocode(address, ip);
    if (!r) return { found: false };
    return {
      found: true,
      route: ((r.address_components || []).find(c => c.types.includes('route')) || {}).long_name || '',
      formatted: String(r.formatted_address || ''),
      // tên các cấp hành chính, từ nhỏ đến lớn như Google trả về
      areas: (r.address_components || []).filter(c => c.types.some(t => AREA.test(t))).map(c => c.long_name).join(', '),
      precision: r.geometry.location_type,
      partial: !!r.partial_match,
      lat: r.geometry.location.lat, lng: r.geometry.location.lng,
    };
  }
  // Vị trí của một phường/xã cũ. Chỉ nhận khi Google trả về đúng một khu vực mang tên đó.
  const ward = str(body.ward, 200);
  if (ward) {
    const c = wards.get(ward);
    if (c && Date.now() - c.t < TTL) return c.v;
    const r = await geocode(ward, ip), name = fold(ward.split(',')[0]).replace(/^(phuong|xa|thi tran|huien) /, '');
    const ok = r && !r.types.some(t => /^(route|street_address|premise|intersection)$/.test(t)) && r.types.some(t => AREA.test(t))
      && (' ' + fold(r.address_components[0].long_name) + ' ').includes(' ' + name + ' ');
    const v = ok ? { found: true, lat: r.geometry.location.lat, lng: r.geometry.location.lng } : { found: false };
    if (wards.size > 5000) wards.delete(wards.keys().next().value);
    wards.set(ward, { t: Date.now(), v });
    return v;
  }
  throw new Fail(400, 'bad_request');
}

function readBody(req) {
  return new Promise((ok, no) => {
    let n = 0; const b = [];
    req.on('data', c => { n += c.length; if (n > 4096) no(new Fail(413, 'too_large')); else b.push(c); });
    req.on('end', () => { try { const j = JSON.parse(Buffer.concat(b)); if (!j || typeof j !== 'object') throw 0; ok(j); } catch { no(new Fail(400, 'bad_request')); } });
    req.on('error', no);
  });
}

http.createServer(async (req, res) => {
  const send = (status, body, head = {}) => { res.writeHead(status, { ...SAFE, ...head }); res.end(req.method === 'HEAD' ? undefined : body); };
  const json = (status, o) => send(status, JSON.stringify(o), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  try {
    const url = req.url.split('?')[0], get = req.method === 'GET' || req.method === 'HEAD';
    if (get && (url === '/' || url === '/index.html')) {
      const h = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', ETag: etag, Vary: 'Accept-Encoding' };
      if (req.headers['if-none-match'] === etag) return send(304, undefined, h);
      if (/\bgzip\b/.test(req.headers['accept-encoding'] || '')) return send(200, gz, { ...h, 'Content-Encoding': 'gzip', 'Content-Length': gz.length });
      return send(200, html, { ...h, 'Content-Length': html.length });
    }
    if (get && url === '/healthz') return send(200, 'ok', { 'Content-Type': 'text/plain' });
    if (get && url === '/api/config') return json(200, { google: !!KEY });
    if (url === '/api/geocode' && req.method === 'POST') {
      // Chỉ trang này được gọi
      let host = ''; try { host = new URL(req.headers.origin).host; } catch {}
      if (host !== req.headers.host || !/^application\/json\b/.test(req.headers['content-type'] || '')) throw new Fail(403, 'forbidden');
      if (!KEY) throw new Fail(503, 'not_configured');
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();
      return json(200, await api(await readBody(req), ip));
    }
    send(404, 'Not found', { 'Content-Type': 'text/plain' });
  } catch (e) {
    if (!(e instanceof Fail)) console.error('lỗi:', e.name, e.message);
    if (e.status === 413) res.setHeader('Connection', 'close');
    if (!res.headersSent) json(e.status || 500, { error: e.code || 'server_error' });
  }
}).listen(PORT, () => console.log(`Cổng ${PORT}, Google: ${KEY ? 'bật' : 'tắt (chưa có GOOGLE_MAPS_API_KEY)'}, tối đa ${DAILY} lượt/ngày`));

for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0));
