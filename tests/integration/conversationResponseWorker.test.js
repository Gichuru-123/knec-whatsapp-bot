'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { prepareDatabase } = require('../helpers/postgres');
const { ConversationSessionStore } = require('../../src/repository/conversationSessionStore');
const { ConversationService } = require('../../src/services/conversation/conversationService');
const { ConversationResponseWorker } = require('../../src/services/conversation/responseWorker');
const { createInitialState } = require('../../src/services/conversation/navigation');
const ACCOUNT = 'AC' + '7'.repeat(32);

async function queueTwoPartResponse(store, conversationId, eventId) {
  return store.applyEvent(conversationId, eventId, ACCOUNT, async () => ({
    state: createInitialState(),
    response: { type: 'knowledge-topic' },
    outboundBody: 'Independent guidance content',
    outboundMessages: [
      { kind: 'text', fallbackText: 'Independent guidance content' },
      { kind: 'quick-reply', fallbackText: 'NEXT • ALL TOPICS', body: 'Navigate this guide', actions: [] }
    ]
  }));
}

test('durable response worker sends one committed body and preserves provider acceptance', async () => {
  const fixture = await prepareDatabase();
  try {
    const store = new ConversationSessionStore(fixture.pool, { ttlSeconds: 3600 });
    await new ConversationService({ store }).process({ conversationId: 'v1:' + '7'.repeat(64),
      eventId: '8'.repeat(64), accountSid: ACCOUNT, input: 'main menu' });
    const sent = [];
    const worker = new ConversationResponseWorker({ store, participant: 'whatsapp:+254700000007',
      async send(to, body) { sent.push([to, body]); return { kind: 'accepted', messageId: 'SM' + '9'.repeat(32), status: 'queued' }; } });
    const competitor = new ConversationResponseWorker({ store, participant: 'whatsapp:+254700000007',
      async send(to, body) { sent.push([to, body]); return { kind: 'accepted', messageId: 'SM' + '9'.repeat(32), status: 'queued' }; } });
    const claims = await Promise.all([worker.tick(), competitor.tick()]);
    assert.equal(claims.filter(Boolean).length, 1);
    assert.equal(await worker.tick(), false);
    assert.equal(sent.length, 1);
    assert.match(sent[0][1].fallbackText, /Welcome! I'm NURU/);
    const row = (await fixture.pool.query('SELECT state,provider_sid,provider_status,attempts FROM conversation.outbox')).rows[0];
    assert.deepEqual(row, { state: 'accepted', provider_sid: 'SM' + '9'.repeat(32), provider_status: 'queued', attempts: 1 });
  } finally { await fixture.close(); }
});

test('expired sending lease becomes uncertain and is never resent automatically', async () => {
  const fixture = await prepareDatabase();
  try {
    const store = new ConversationSessionStore(fixture.pool, { ttlSeconds: 3600 });
    await new ConversationService({ store }).process({ conversationId: 'v1:' + 'a'.repeat(64),
      eventId: 'b'.repeat(64), accountSid: ACCOUNT, input: '1' });
    const claim = await store.claimOutbox('11111111-1111-4111-8111-111111111111');
    assert.ok(claim);
    const owned = (await fixture.pool.query(`SELECT state,attempts,claim_owner::text,claim_token::text
      FROM conversation.outbox`)).rows[0];
    assert.equal(owned.state, 'sending');
    assert.equal(owned.attempts, 1);
    assert.equal(owned.claim_owner, claim.owner);
    assert.equal(owned.claim_token, claim.token);
    await fixture.pool.query("UPDATE conversation.outbox SET lease_until=clock_timestamp()-interval '1 second'");
    await assert.rejects(store.finishOutbox(claim,
      { kind: 'accepted', messageId: 'SM' + 'f'.repeat(32), status: 'queued' }), /DATABASE_OPERATION_FAILED/);
    assert.equal((await fixture.pool.query('SELECT state FROM conversation.outbox')).rows[0].state, 'sending');
    let sends = 0;
    const worker = new ConversationResponseWorker({ store, participant: 'whatsapp:+254700000007', async send() { sends += 1; } });
    assert.equal(await worker.tick(), false);
    assert.equal(sends, 0);
    const recovered = (await fixture.pool.query(`SELECT state,outcome,attempts,claim_owner,claim_token,lease_until
      FROM conversation.outbox`)).rows[0];
    assert.deepEqual(recovered, { state: 'uncertain', outcome: 'lease_expired', attempts: 1,
      claim_owner: null, claim_token: null, lease_until: null });
  } finally { await fixture.close(); }
});

test('early and out-of-order callbacks reconcile without regressing delivery progress', async () => {
  const fixture = await prepareDatabase();
  try {
    const store = new ConversationSessionStore(fixture.pool, { ttlSeconds: 3600 });
    await new ConversationService({ store }).process({ conversationId: 'v1:' + 'c'.repeat(64),
      eventId: 'd'.repeat(64), accountSid: ACCOUNT, input: '1' });
    const claim = await store.claimOutbox('22222222-2222-4222-8222-222222222222');
    const sid = 'SM' + 'e'.repeat(32);
    await store.recordCallback({ accountSid: ACCOUNT, messageSid: sid, status: 'delivered' });
    const early = await fixture.pool.query(`SELECT status FROM conversation.callbacks
      WHERE account_sid=$1 AND message_sid=$2`, [ACCOUNT, sid]);
    assert.deepEqual(early.rows, [{ status: 'delivered' }]);
    await store.finishOutbox(claim, { kind: 'accepted', messageId: sid, status: 'queued' });
    const reconciled = (await fixture.pool.query('SELECT state,provider_status,review_required FROM conversation.outbox')).rows[0];
    assert.deepEqual(reconciled, { state: 'accepted', provider_status: 'delivered', review_required: false });
    await store.recordCallback({ accountSid: ACCOUNT, messageSid: sid, status: 'sent' });
    await store.recordCallback({ accountSid: ACCOUNT, messageSid: sid, status: 'failed', errorCode: 63000 });
    const row = (await fixture.pool.query('SELECT provider_status,review_required FROM conversation.outbox')).rows[0];
    assert.deepEqual(row, { provider_status: 'delivered', review_required: true });
    assert.equal((await fixture.pool.query('SELECT count(*)::integer AS count FROM conversation.callbacks')).rows[0].count, 3);
    await fixture.pool.query("UPDATE conversation.callbacks SET received_at=clock_timestamp()-interval '8 days'");
    assert.equal(await store.cleanupCallbacks({ retentionSeconds: 604800 }), 3);
  } finally { await fixture.close(); }
});

test('content is accepted before its independent navigation control can be claimed', async () => {
  const fixture = await prepareDatabase();
  try {
    const store = new ConversationSessionStore(fixture.pool, { ttlSeconds: 3600 });
    await queueTwoPartResponse(store, 'v1:' + '1'.repeat(64), '2'.repeat(64));
    const sent = [];
    const worker = new ConversationResponseWorker({ store, participant: 'whatsapp:+254700000007',
      async send(to, payload) {
        sent.push(payload.fallbackText);
        return { kind: 'accepted', messageId: 'SM' + String(sent.length).repeat(32), status: 'queued' };
      } });
    assert.equal(await worker.tick(), true);
    assert.deepEqual(sent, ['Independent guidance content']);
    assert.equal(await worker.tick(), true);
    assert.deepEqual(sent, ['Independent guidance content', 'NEXT • ALL TOPICS']);
    const rows = (await fixture.pool.query(`SELECT sequence_position,sequence_count,state
      FROM conversation.outbox ORDER BY sequence_position`)).rows;
    assert.deepEqual(rows, [
      { sequence_position: 1, sequence_count: 2, state: 'accepted' },
      { sequence_position: 2, sequence_count: 2, state: 'accepted' }
    ]);
  } finally { await fixture.close(); }
});

test('failed content blocks navigation without creating a false control delivery', async () => {
  const fixture = await prepareDatabase();
  try {
    const store = new ConversationSessionStore(fixture.pool, { ttlSeconds: 3600 });
    await queueTwoPartResponse(store, 'v1:' + '3'.repeat(64), '4'.repeat(64));
    const claim = await store.claimOutbox('33333333-3333-4333-8333-333333333333');
    assert.equal(claim.sequence_position, 1);
    await store.finishOutbox(claim, { kind: 'failed' });
    assert.equal(await store.claimOutbox('44444444-4444-4444-8444-444444444444'), null);
    const rows = (await fixture.pool.query(`SELECT sequence_position,state,outcome
      FROM conversation.outbox ORDER BY sequence_position`)).rows;
    assert.deepEqual(rows, [
      { sequence_position: 1, state: 'failed', outcome: 'failed' },
      { sequence_position: 2, state: 'failed', outcome: 'dependency_failed' }
    ]);
  } finally { await fixture.close(); }
});
