'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { prepareDatabase } = require('../helpers/postgres');
const { ConversationSessionStore } = require('../../src/repository/conversationSessionStore');
const { FeedbackStore } = require('../../src/repository/feedbackStore');
const { ConversationService } = require('../../src/services/conversation/conversationService');

const CONVERSATION = 'v1:' + '9'.repeat(64);
const ACCOUNT = 'AC' + '9'.repeat(32);
const event = number => number.toString(16).padStart(64, '0');

async function send(service, number, input) {
  return service.process({ conversationId: CONVERSATION, eventId: event(number), accountSid: ACCOUNT, input });
}

async function reachComplaintConfirmation(service, offset = 0) {
  await send(service, offset + 1, 'Any first contact');
  await send(service, offset + 2, { selectionId: 'nuru:select:queries' });
  await send(service, offset + 3, { selectionId: 'nuru:select:queries.lodge-complaint' });
  const accepted = await send(service, offset + 4, { selectionId: 'nuru:intake:accept' });
  assert.equal(accepted.response.stage, 'service');
  await send(service, offset + 5, { selectionId: 'nuru:intake:qmis-online' });
  await send(service, offset + 6, { selectionId: 'nuru:intake:portal-issue' });
  return send(service, offset + 7, 'QMIS haifunguki leo. Please help us understand the interruption.');
}

test('complaint commits once with history and durable acknowledgement recovery', async () => {
  const fixture = await prepareDatabase();
  try {
    const store = new ConversationSessionStore(fixture.pool, { ttlSeconds: 3600 });
    const service = new ConversationService({ store, feedbackStore: new FeedbackStore({ dailyLimit: 5 }) });
    const review = await reachComplaintConfirmation(service);
    assert.equal(review.response.stage, 'confirm');
    const submitted = await send(service, 8, { selectionId: 'nuru:intake:submit' });
    assert.equal(submitted.response.type, 'feedback_acknowledgement');
    assert.match(submitted.response.reference, /^NURU-C-\d{8}-[A-Z2-9]{6}$/);
    const duplicate = await send(service, 8, { selectionId: 'nuru:intake:submit' });
    assert.equal(duplicate.duplicate, true);
    assert.equal(duplicate.response.reference, submitted.response.reference);
    const recovered = await send(service, 9, { selectionId: 'nuru:intake:submit' });
    assert.equal(recovered.response.reference, submitted.response.reference);
    assert.equal(recovered.response.recovered, true);
    const records = await fixture.pool.query('SELECT * FROM feedback.submissions');
    assert.equal(records.rows.length, 1);
    assert.equal(records.rows[0].description, 'QMIS haifunguki leo. Please help us understand the interruption.');
    assert.equal(records.rows[0].status, 'received');
    assert.equal(records.rows[0].participant_reference, CONVERSATION);
    const history = await fixture.pool.query('SELECT previous_status,new_status,actor_identifier FROM feedback.status_history');
    assert.deepEqual(history.rows, [{ previous_status: null, new_status: 'received', actor_identifier: 'system:nuru' }]);
    assert.equal((await fixture.pool.query("SELECT count(*)::integer count FROM conversation.outbox WHERE body LIKE '%NURU-C-%'")).rows[0].count, 2);
  } finally { await fixture.close(); }
});

test('feedback supports edit, cancel and exact Unicode persistence', async () => {
  const fixture = await prepareDatabase();
  try {
    const store = new ConversationSessionStore(fixture.pool, { ttlSeconds: 3600 });
    const service = new ConversationService({ store, feedbackStore: new FeedbackStore() });
    await send(service, 20, 'Niaje');
    await send(service, 21, { selectionId: 'nuru:select:queries' });
    await send(service, 22, { selectionId: 'nuru:select:queries.share-feedback' });
    await send(service, 23, { selectionId: 'nuru:intake:accept' });
    await send(service, 24, { selectionId: 'nuru:intake:suggestion' });
    await send(service, 25, { selectionId: 'nuru:intake:not-specified' });
    await send(service, 26, 'Huduma ni nzuri, lakini tafadhali boresha maelekezo. 💚');
    const edit = await send(service, 27, { selectionId: 'nuru:intake:edit' });
    assert.equal(edit.response.stage, 'description');
    await send(service, 28, 'Huduma ni nzuri. Tafadhali boresha maelekezo ya QMIS. 💚');
    const saved = await send(service, 29, { selectionId: 'nuru:intake:submit' });
    assert.match(saved.response.reference, /^NURU-F-/);
    const row = (await fixture.pool.query("SELECT * FROM feedback.submissions WHERE submission_type='feedback'")).rows[0];
    assert.equal(row.description, 'Huduma ni nzuri. Tafadhali boresha maelekezo ya QMIS. 💚');

    const other = new ConversationService({ store, feedbackStore: new FeedbackStore() });
    const second = 'v1:' + '8'.repeat(64);
    const call = (n, input) => other.process({ conversationId: second, eventId: event(100 + n), accountSid: ACCOUNT, input });
    await call(1, 'Hello'); await call(2, { selectionId: 'nuru:select:queries' });
    await call(3, { selectionId: 'nuru:select:queries.lodge-complaint' });
    const cancelled = await call(4, { selectionId: 'nuru:intake:cancel' });
    assert.equal(cancelled.response.type, 'feedback_cancelled');
    assert.equal((await fixture.pool.query('SELECT count(*)::integer count FROM feedback.submissions')).rows[0].count, 1);
  } finally { await fixture.close(); }
});

test('database failure cannot create a false acknowledgement', async () => {
  const fixture = await prepareDatabase();
  try {
    const store = new ConversationSessionStore(fixture.pool, { ttlSeconds: 3600 });
    const failing = { async createSubmission() { throw new Error('synthetic failure'); }, async findLatest() { return null; } };
    const service = new ConversationService({ store, feedbackStore: failing });
    await reachComplaintConfirmation(service, 200);
    await assert.rejects(send(service, 208, { selectionId: 'nuru:intake:submit' }), /DATABASE_OPERATION_FAILED/);
    assert.equal((await fixture.pool.query('SELECT count(*)::integer count FROM feedback.submissions')).rows[0].count, 0);
    const session = await store.read(CONVERSATION);
    assert.equal(session.state.workflow.stage, 'confirm');
  } finally { await fixture.close(); }
});

test('status history is append-only and management view excludes participant identity', async () => {
  const fixture = await prepareDatabase();
  try {
    const columns = (await fixture.pool.query(`SELECT column_name FROM information_schema.columns
      WHERE table_schema='feedback' AND table_name='management_submissions'`)).rows.map(row => row.column_name);
    assert.equal(columns.includes('participant_reference'), false);
    assert.equal(columns.includes('conversation_id'), false);
    const store = new ConversationSessionStore(fixture.pool, { ttlSeconds: 3600 });
    const service = new ConversationService({ store, feedbackStore: new FeedbackStore() });
    await reachComplaintConfirmation(service, 300);
    await send(service, 308, { selectionId: 'nuru:intake:submit' });
    await assert.rejects(fixture.pool.query("UPDATE feedback.status_history SET reason='changed'"), /append-only/);
    await assert.rejects(fixture.pool.query('DELETE FROM feedback.status_history'), /append-only/);
  } finally { await fixture.close(); }
});
