'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createSender, createConversationSender } = require('../../src/services/messaging/twilioHttpClient');
const { DIAGNOSTIC_REPLY } = require('../../src/services/messaging/deliveryService');

test('restricted SDK transport classifies local responses and never follows redirects', async () => {
  const settings = { accountSid: 'AC' + '1'.repeat(32), authToken: 'synthetic-fixture-not-a-secret',
    from: 'whatsapp:+14155238886', recipient: 'whatsapp:+254700000001',
    status: { url: 'https://example.invalid/api/v1/webhook/twilio/status' }, timeoutMs: 200 };
  let response = { status: 201, body: { account_sid: settings.accountSid, sid: 'SM' + '1'.repeat(32), status: 'queued' } };
  let calls = 0;
  const server = http.createServer((req, res) => {
    calls++;
    req.resume();
    if (response.status === 0) return;
    res.writeHead(response.status, { Location: 'http://127.0.0.1:1/private' });
    res.end(JSON.stringify(response.body));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const send = createSender(settings, { testTarget: `http://127.0.0.1:${server.address().port}` });
    assert.equal((await send(settings.recipient, DIAGNOSTIC_REPLY)).kind, 'accepted');
    response = { status: 429, body: { code: 20429 } };
    assert.equal((await send(settings.recipient, DIAGNOSTIC_REPLY)).kind, 'retry');
    for (const status of [302, 500, 0]) {
      response = { status, body: {} };
      assert.equal((await send(settings.recipient, DIAGNOSTIC_REPLY)).kind, 'uncertain');
    }
    assert.equal(calls, 5);
    for (const body of [{ data: 'x'.repeat(70000) }, { account_sid: 'wrong', sid: 'SM' + '1'.repeat(32), status: 'queued' },
      { account_sid: settings.accountSid, sid: 'invalid', status: 'queued' }]) {
      response = { status: 201, body };
      assert.equal((await send(settings.recipient, DIAGNOSTIC_REPLY)).kind, 'uncertain');
    }
    await assert.rejects(send(settings.recipient, 'unapproved text'));
    assert.equal(calls, 8);
    response = { status: 201, body: { account_sid: settings.accountSid, sid: 'SM' + '2'.repeat(32), status: 'queued' } };
    const sendMenu = createConversationSender(settings, { testTarget: `http://127.0.0.1:${server.address().port}` });
    assert.equal((await sendMenu(settings.recipient, 'KNEC menu\n1. Registration')).kind, 'accepted');
    await assert.rejects(sendMenu(settings.recipient, ''));
    await assert.rejects(sendMenu(settings.recipient, 'x'.repeat(1601)));
    assert.equal(calls, 9);
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});

test('interactive sender provisions one cached Content asset and submits ContentSid', async () => {
  const settings = { accountSid: 'AC' + '1'.repeat(32), authToken: 'synthetic-fixture-not-a-secret',
    from: 'whatsapp:+14155238886', recipients: ['whatsapp:+254700000001'], openSandboxParticipants: true,
    status: { url: 'https://example.invalid/api/v1/webhook/twilio/status' }, timeoutMs: 200 };
  const created = [];
  const sent = [];
  const contentClient = {
    content: { v1: { contents: { async create(value) { created.push(value); return { sid: 'HX' + 'a'.repeat(32) }; } } } },
    messages: { async create(value) { sent.push(value); return { sid: 'SM' + 'b'.repeat(32), status: 'queued' }; } }
  };
  let clock = 0;
  const sender = createConversationSender(settings, { contentClient, now: () => clock, sleep: async ms => { clock += ms; } });
  const payload = { kind: 'list', fallbackText: '1. Exams', interactive: { kind: 'list', body: 'Choose', button: 'VIEW SERVICES',
    items: [{ item: 'Exams', id: 'nuru:select:registration', description: 'Open exams' }] } };
  assert.equal((await sender('whatsapp:+254700000009', payload)).kind, 'accepted');
  assert.equal((await sender('whatsapp:+254700000009', payload)).kind, 'accepted');
  assert.equal(created.length, 1);
  assert.equal(sent.length, 2);
  assert.equal(sent[0].contentSid, 'HX' + 'a'.repeat(32));
  assert.ok(clock >= 3000);
});

test('known interactive rejection falls back once while uncertain rejection never sends text', async () => {
  const settings = { accountSid: 'AC' + '1'.repeat(32), authToken: 'synthetic-fixture-not-a-secret',
    from: 'whatsapp:+14155238886', recipients: ['whatsapp:+254700000001'], openSandboxParticipants: true,
    status: { url: 'https://example.invalid/api/v1/webhook/twilio/status' }, timeoutMs: 200 };
  let textCalls = 0;
  const server = http.createServer((req, res) => { textCalls++; req.resume(); res.writeHead(201);
    res.end(JSON.stringify({ account_sid: settings.accountSid, sid: 'SM' + 'c'.repeat(32), status: 'queued' })); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const payload = { kind: 'list', fallbackText: '1. Exams', interactive: { kind: 'list', body: 'Choose', button: 'VIEW SERVICES',
    items: [{ item: 'Exams', id: 'nuru:select:registration', description: 'Open exams' }] } };
  try {
    const rejected = { content: { v1: { contents: { async create() { const error = new Error(); error.status = 400; throw error; } } } }, messages: {} };
    const fallback = createConversationSender(settings, { contentClient: rejected, testTarget: `http://127.0.0.1:${server.address().port}`,
      now: () => 0, sleep: async () => {} });
    assert.equal((await fallback('whatsapp:+254700000009', payload)).kind, 'accepted');
    assert.equal(textCalls, 1);
    const uncertain = { content: { v1: { contents: { async create() { throw new Error(); } } } }, messages: {} };
    const noFallback = createConversationSender(settings, { contentClient: uncertain, testTarget: `http://127.0.0.1:${server.address().port}`,
      now: () => 0, sleep: async () => {} });
    assert.equal((await noFallback('whatsapp:+254700000009', payload)).kind, 'uncertain');
    assert.equal(textCalls, 1);
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});
