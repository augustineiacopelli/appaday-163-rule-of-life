// Reference home server for AppADay sync. Same contract as AppsScript-Code.gs,
// so an app switches from Drive to this by pasting a new URL in Settings.
// Node 18+, no dependencies:  PASS=yourpassphrase PORT=8787 node sync-server.js
// Data lands in ./sync-data/appaday-NNN-sync.json. Put it behind HTTPS
// (Caddy, Tailscale Funnel, or Cloudflare Tunnel), since the apps are served
// over https and browsers block calls to plain http from them.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PASS = process.env.PASS || '';
const PORT = +process.env.PORT || 8787;
const DIR = process.env.DATA_DIR || path.join(__dirname, 'sync-data');
if (PASS.length < 12) { console.error('Set PASS to a passphrase of 12 characters or more.'); process.exit(1); }
fs.mkdirSync(DIR, { recursive: true });

const fileFor = (app) => path.join(DIR, 'appaday-' + app + '-sync.json');
const cleanApp = (a) => (/^\d{3,4}$/.test(String(a || '')) ? String(a) : '');
function read(app) {
  try { const o = JSON.parse(fs.readFileSync(fileFor(app), 'utf8')); if (typeof o.rev !== 'number') o.rev = 0; return o; }
  catch (e) { return { app, rev: 0, updatedAt: '', data: null }; }
}
function write(app, obj) {
  const f = fileFor(app), tmp = f + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj));
  fs.renameSync(tmp, f);
}
function send(res, obj) {
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' });
    return res.end();
  }
  if (req.method === 'GET') {
    if (u.searchParams.get('pass') !== PASS) return send(res, { error: 'unauthorized' });
    const app = cleanApp(u.searchParams.get('app'));
    return app ? send(res, read(app)) : send(res, { error: 'bad app' });
  }
  if (req.method === 'POST') {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 5e6) req.destroy(); });
    req.on('end', () => {
      let b; try { b = JSON.parse(raw); } catch (e) { return send(res, { error: 'bad request body' }); }
      if (b.pass !== PASS) return send(res, { error: 'unauthorized' });
      const app = cleanApp(b.app);
      if (!app) return send(res, { error: 'bad app' });
      if (b.data === undefined) return send(res, { error: 'no data' });
      const cur = read(app); // single-threaded, so read-check-write cannot interleave
      if (typeof b.baseRev === 'number' && b.baseRev !== cur.rev) return send(res, { error: 'conflict', rev: cur.rev });
      const next = { app, rev: cur.rev + 1, updatedAt: new Date().toISOString(), data: b.data };
      try { fs.mkdirSync(DIR, { recursive: true }); write(app, next); }
      catch (e) { return send(res, { error: 'write failed' }); }
      send(res, { ok: true, rev: next.rev });
    });
    return;
  }
  res.writeHead(405); res.end();
}).listen(PORT, () => console.log('AppADay sync listening on ' + PORT));
