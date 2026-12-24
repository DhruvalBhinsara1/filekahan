// Run `npm run dev` first. For the hosted server: MCP_URL=https://.../mcp npm test
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const url = new URL(process.env.MCP_URL ?? 'http://localhost:8787/mcp');
const vars = readFileSync('.dev.vars', 'utf8');
const token = vars.match(/^MCP_TOKEN=(.*)$/m)[1];
const key = vars.match(/^CHATGPT_KEY=(.*)$/m)[1];

assert.equal((await fetch(url, { method: 'POST' })).status, 401);
for (const path of ['/', '/documents', '/payment', '/payment.js', '/chat.js', '/fx.js', '/help', '/privacy', '/terms', '/style.css', '/home.js', '/docs.js', '/checks.js', '/robots.txt', '/sitemap.xml', '/og.png', '/icon.svg'])
  assert.equal((await fetch(new URL(path, url))).status, 200, path);
assert.equal((await fetch(new URL('/nope', url))).status, 404);
for (const path of ['/', '/nope']) {
  const { headers } = await fetch(new URL(path, url));
  assert.match(headers.get('content-security-policy'), /frame-ancestors 'none'/, path);
  assert.equal(headers.get('x-content-type-options'), 'nosniff', path);
}
assert.equal((await fetch(new URL('/home.js', url))).headers.get('x-frame-options'), 'DENY');
assert.equal((await fetch(new URL('/api?scheme=__proto__&stage=at_institute', url))).status, 400);
// Refused before the AI is ever called, so these cost nothing.
const post = (body, headers = {}) => fetch(new URL('/api/remark', url), { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body });
assert.equal((await post('{"remark":"x"}', { origin: 'https://evil.example' })).status, 403);
assert.equal((await post(JSON.stringify({ remark: 'a'.repeat(10000) }))).status, 413);

const client = new Client({ name: 'test', version: '1.0.0' });
await client.connect(new StreamableHTTPClientTransport(url, { requestInit: { headers: { authorization: `Bearer ${token}` } } }));
const { tools } = await client.listTools();
assert.deepEqual(tools.map((t) => t.name), ['explain_status', 'next_deadline', 'draft_escalation', 'diagnose_payment', 'explain_remark']);
const result = await client.callTool({ name: 'explain_status', arguments: { scheme: 'general', stage: 'at_institute' } });
assert.ok(!result.isError, result.content[0].text);
console.log('OK:', JSON.parse(result.content[0].text).holder);
const pay = await client.callTool({ name: 'diagnose_payment', arguments: { problem: 'not_seeded' } });
assert.match(pay.content[0].text, /NPCI mapper/);
await client.close();
// The secret address works without a token; a wrong one does not exist.
const linked = new Client({ name: 'test', version: '1.0.0' });
await linked.connect(new StreamableHTTPClientTransport(new URL(`/mcp/${key}`, url)));
assert.equal((await linked.listTools()).tools.length, 5);
await linked.close();
assert.equal((await fetch(new URL('/mcp/wrong', url), { method: 'POST' })).status, 404);
