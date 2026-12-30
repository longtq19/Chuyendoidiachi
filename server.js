// Phục vụ trang và dữ liệu bản đồ. Không gọi dịch vụ ngoài, không nhận địa chỉ của người dùng.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');

const PORT = +process.env.PORT || 80;
const pack = (body, type, cache) => {
  const gz = zlib.gzipSync(body, { level: 9 });
  return { body, gz, type, cache, etag: '"' + crypto.createHash('sha1').update(body).digest('hex') + '"' };
};
const page = pack(fs.readFileSync(path.join(__dirname, 'index.html')), 'text/html; charset=utf-8', 'no-cache');

// geo.json.gz: { o: {phường cũ bị tách}, n: {đơn vị mới} }. Mỗi mục được gửi riêng khi trang cần.
const geo = new Map();
for (const [kind, units] of Object.entries(JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'geo.json.gz'))))))
  for (const id in units) geo.set(`/geo/${kind}/${id}.json`, Buffer.from(JSON.stringify(units[id])));
const packed = new Map();

const SAFE = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; form-action 'none'",
};

http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  const send = (status, body, head) => { res.writeHead(status, { ...SAFE, ...head }); res.end(req.method === 'HEAD' ? undefined : body); };
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, 'Method not allowed', { 'Content-Type': 'text/plain', Allow: 'GET, HEAD' });
  if (url === '/healthz') return send(200, 'ok', { 'Content-Type': 'text/plain' });
  let f = url === '/' || url === '/index.html' ? page : packed.get(url);
  if (!f && geo.has(url)) packed.set(url, f = pack(geo.get(url), 'application/json; charset=utf-8', 'public, max-age=86400'));
  if (!f) return send(404, 'Not found', { 'Content-Type': 'text/plain' });
  const h = { 'Content-Type': f.type, 'Cache-Control': f.cache, ETag: f.etag, Vary: 'Accept-Encoding' };
  if (req.headers['if-none-match'] === f.etag) return send(304, undefined, h);
  if (/\bgzip\b/.test(req.headers['accept-encoding'] || '')) return send(200, f.gz, { ...h, 'Content-Encoding': 'gzip', 'Content-Length': f.gz.length });
  send(200, f.body, { ...h, 'Content-Length': f.body.length });
}).listen(PORT, () => console.log(`Cổng ${PORT}, ${geo.size} khu vực có bản đồ`));

for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0));
