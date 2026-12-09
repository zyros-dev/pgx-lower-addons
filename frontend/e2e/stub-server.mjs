import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'build');
const table = [
  'l_returnflag | l_linestatus | sum_qty | count_order',
  '-'.repeat(50),
  'A | F | 37734107.00 | 1478493',
  'N | O | 74476040.00 | 2920374',
].join('\n');
const plan = 'Sort  (cost=1.00..1.01 rows=4)\n  Sort Key: l_returnflag\nExecution Time: 211.9 ms';
const types = { js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', png: 'image/png', html: 'text/html' };

function answer(sql) {
  const out = [
    { title: 'Query Results', content: table, latency_ms: null },
    { title: 'IR: RelAlg: Before Optimization', content: 'module { relalg.basetable }', latency_ms: null },
    { title: 'IR: DB+DSA+Util', content: 'module { db.compare }', latency_ms: null },
  ];
  if (!sql.includes('noprofile')) {
    out.push({
      title: 'Profile',
      content: JSON.stringify({ parse_ms: 2.3, lowering_ms: 5.4, llvm_compile_ms: 17.7, execute_ms: 13.0 }),
      latency_ms: null,
    });
  }
  return {
    cached: false,
    result: {
      main_display: 'ok',
      results: [
        {
          database: 'PostgreSQL', version: '17', cached: false, latency_ms: 250,
          outputs: [
            { title: 'Query Plan (EXPLAIN ANALYZE)', content: plan, latency_ms: null },
            { title: 'Query Results', content: table, latency_ms: 211.9 },
          ],
        },
        { database: 'pgx-lower', version: '17.5', cached: false, latency_ms: 38.4, outputs: out },
      ],
    },
  };
}

http.createServer((req, res) => {
  const url = (req.url ?? '/').split('?')[0];
  if (req.method === 'POST' && url === '/api/query') {
    let body = '';
    req.on('data', (d) => { body += d; });
    req.on('end', () => {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(answer(JSON.parse(body).query)));
    });
    return;
  }
  const q = url.match(/^\/api\/resources\/(\d+)\.sql$/);
  if (q) {
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end(`select l_returnflag from lineitem -- Q${q[1]}`);
    return;
  }
  let file = path.join(root, url);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html');
  res.writeHead(200, { 'content-type': types[file.split('.').pop() ?? ''] ?? 'application/octet-stream' });
  res.end(fs.readFileSync(file));
}).listen(8801, '127.0.0.1');
