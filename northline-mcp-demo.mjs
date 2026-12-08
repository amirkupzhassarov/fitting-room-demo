#!/usr/bin/env node
import readline from 'node:readline';

// Independent example. Fictional records only; state lives in this process.
const tasks = [
  { id: 'REQ-104', title: 'Supplier price mismatch', source: 'Sample supplier feed', check: 'Hold changes beyond the price guardrail.', nextStep: 'Confirm the source price before update.' },
  { id: 'REQ-107', title: 'Duplicate enquiry', source: 'Sample enquiry form', check: 'Compare contact, topic and time.', nextStep: 'Merge or route one clean request.' },
  { id: 'REQ-112', title: 'Inventory value missing', source: 'Sample catalogue file', check: 'Never infer stock from an empty value.', nextStep: 'Request a corrected record.' },
];
const reviews = new Map();
const toolSpecs = [
  { name: 'list_my_tasks', description: 'List fictional retail operations requests and their local review status.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'get_task_context', description: 'Read one fictional request and its review rule.', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'], additionalProperties: false } },
  { name: 'record_review', description: 'Record a review in this demo process only. No external system is changed.', inputSchema: { type: 'object', properties: { id: { type: 'string' }, outcome: { type: 'string', enum: ['approved', 'needs_correction'] } }, required: ['id', 'outcome'], additionalProperties: false } },
];

function result(value, isError = false) {
  return { content: [{ type: 'text', text: JSON.stringify(value) }], ...(isError ? { isError: true } : {}) };
}

function call(name, args = {}) {
  if (name === 'list_my_tasks') return result(tasks.map(({ id, title, source }) => ({ id, title, source, review: reviews.get(id) ?? 'pending' })));
  const task = tasks.find(t => t.id === args.id);
  if (!task) return result({ error: 'Unknown fictional request' }, true);
  if (name === 'get_task_context') return result({ ...task, review: reviews.get(task.id) ?? 'pending' });
  if (name === 'record_review') {
    if (!['approved', 'needs_correction'].includes(args.outcome)) return result({ error: 'Invalid outcome' }, true);
    reviews.set(task.id, args.outcome);
    return result({ id: task.id, outcome: args.outcome, stored: 'in memory only' });
  }
  return result({ error: 'Unknown tool' }, true);
}

function respond(message) {
  if (!('id' in message)) return;
  const { id, method, params = {} } = message;
  let response;
  if (method === 'initialize') response = { protocolVersion: '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'northline-fictional-demo', version: '1.0.0' } };
  else if (method === 'ping') response = {};
  else if (method === 'tools/list') response = { tools: toolSpecs };
  else if (method === 'tools/call') response = call(params.name, params.arguments);
  else { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } }) + '\n'); return; }
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result: response }) + '\n');
}

const lines = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
lines.on('line', line => {
  try { respond(JSON.parse(line)); }
  catch { process.stderr.write('Invalid JSON-RPC line ignored\n'); }
});
