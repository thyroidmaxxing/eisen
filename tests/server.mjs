// Kleiner Server für die Tests. /data/ kommt aus tests/daten mit erfundenen Werten,
// damit kein Test von echten Daten abhängt.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HIER = path.dirname(fileURLToPath(import.meta.url)), WURZEL = path.join(HIER, '..');
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
export const fehlend = new Set(), ersatz = new Map();
export function starten() {
  return new Promise(ok => { const s = http.createServer((q, a) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') p = '/index.html';
    const f = p.startsWith('/data/') ? path.join(HIER, 'daten', path.basename(p)) : path.join(WURZEL, path.normalize(p));
    if (fehlend.has(path.basename(p)) || !f.startsWith(WURZEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end() }
    if (ersatz.has(p)) { a.writeHead(200, { 'content-type': TYP[path.extname(f)], 'cache-control': 'no-store' }); return a.end(ersatz.get(p)) }
    a.writeHead(200, { 'content-type': TYP[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(a);
  }); s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, zu: () => { s.closeAllConnections(); s.close() } })) });
}
