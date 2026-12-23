// Run `npm run dev` first. For the hosted server: MCP_URL=https://.../mcp npm test
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const url = new URL(process.env.MCP_URL ?? 'http://localhost:8787/mcp');
const token = readFileSync('.dev.vars', 'utf8').match(/^MCP_TOKEN=(.*)$/m)[1];

assert.equal((await fetch(url, { method: 'POST' })).status, 401);
for (const path of ['/', '/documents', '/help', '/privacy', '/terms', '/style.css', '/home.js', '/docs.js', '/checks.js', '/robots.txt', '/sitemap.xml', '/og.png', '/icon.svg'])
  assert.equal((await fetch(new URL(path, url))).status, 200, path);
assert.equal((await fetch(new URL('/nope', url))).status, 404);

const client = new Client({ name: 'test', version: '1.0.0' });
await client.connect(new StreamableHTTPClientTransport(url, { requestInit: { headers: { authorization: `Bearer ${token}` } } }));
const { tools } = await client.listTools();
assert.deepEqual(tools.map((t) => t.name), ['explain_status', 'next_deadline', 'draft_escalation', 'explain_remark']);
const result = await client.callTool({ name: 'explain_status', arguments: { scheme: 'general', stage: 'at_institute' } });
assert.ok(!result.isError, result.content[0].text);
console.log('OK:', JSON.parse(result.content[0].text).holder);
await client.close();
