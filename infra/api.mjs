import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('/data/portal.sqlite');
db.exec(`CREATE TABLE IF NOT EXISTS schema_versions (
  version INTEGER PRIMARY KEY, applied_at TEXT DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO schema_versions(version) VALUES (1);`);
const version = db.prepare('SELECT MAX(version) AS version FROM schema_versions');

createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' || req.url !== '/api/v1/health') {
    return res.writeHead(404).end();
  }
  res.setHeader('Content-Type', 'application/json');
  try {
    res.end(JSON.stringify({ok:true, schema:version.get().version}));
  } catch {
    res.writeHead(503).end('{"ok":false}');
  }
}).listen(3000, '0.0.0.0');
