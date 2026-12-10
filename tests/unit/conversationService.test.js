'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { ConversationService } = require('../../src/services/conversation/conversationService');
const { createInitialState } = require('../../src/services/conversation/navigation');

const ID = 'v1:' + 'b'.repeat(64);
const EVENT = 'd'.repeat(64);
const ACCOUNT = 'AC' + '1'.repeat(32);

test('Phase 5: service starts a new session and saves before returning', async () => {
  const calls = [];
  const store = {
    async applyEvent(id, eventId, accountSid, operation) {
      calls.push(['apply', id, eventId, accountSid]);
      const outcome = await operation({ state: null, started: true, restarted: false });
      calls.push(['state', outcome.state.currentNodeId]);
      return { ...outcome, duplicate: false, revision: 1, started: true, restarted: false };
    }
  };
  const result = await new ConversationService({ store }).process({ conversationId: ID, eventId: EVENT, accountSid: ACCOUNT, input: '1' });
  assert.equal(result.response.type, 'menu');
  assert.equal(result.duplicate, false);
  assert.deepEqual(result.session, { revision: 1, started: true, restarted: false });
  assert.deepEqual(calls, [['apply', ID, EVENT, ACCOUNT], ['state', 'root']]);
});

test('Phase 5: service resumes current state with its exact revision', async () => {
  const state = { ...createInitialState(), currentNodeId: 'registration', path: ['root', 'registration'] };
  const store = {
    async applyEvent(id, eventId, accountSid, operation) {
      const outcome = await operation({ state, started: false, restarted: false });
      assert.equal(outcome.state.currentNodeId, 'registration.business-technical');
      return { ...outcome, duplicate: false, revision: 8, started: false, restarted: false };
    }
  };
  const result = await new ConversationService({ store }).process({ conversationId: ID, eventId: EVENT, accountSid: ACCOUNT, input: '6' });
  assert.deepEqual(result.session, { revision: 8, started: false, restarted: false });
});

test('Phase 5: an expired session restarts with the welcome experience', async () => {
  const store = {
    async applyEvent(id, eventId, accountSid, operation) {
      const outcome = await operation({ state: null, started: false, restarted: true });
      assert.equal(outcome.state.currentNodeId, 'root');
      assert.equal(outcome.response.reason, 'welcome');
      return { ...outcome, duplicate: false, revision: 5, started: false, restarted: true };
    }
  };
  const result = await new ConversationService({ store }).process({ conversationId: ID, eventId: EVENT, accountSid: ACCOUNT, input: '2' });
  assert.deepEqual(result.session, { revision: 5, started: false, restarted: true });
});

test('NURU welcomes every first-contact message without validating it as a selection', async () => {
  const inputs = [
    'Good morning sir', 'Hello', 'hi', 'HEY', 'Start', 'Niaje', 'buda', 'wewe', 'Habari', 'Hujambo',
    'Mambo', 'Sasa', 'Salama', 'Shikamoo', 'Habari yako', 'Uko aje', 'Mko poa', 'Asubuhi njema', 'Jioni njema', 'Usiku mwema',
    'helo', 'hii', 'hallo', 'goood morning', 'morning', 'afternoon', 'good evening', 'yo', 'sup', 'hey there',
    'I need help', 'Where are my results?', 'certificate lost', 'QMIS', 'registration', 'complaint', '12345', '999', '???', 'random words',
    '🙂', '👋', '✨', '📝', '🇰🇪', 'bonjour', 'hola', 'sawubona', 'test message', 'anything at all'
  ];
  assert.equal(inputs.length, 50);
  for (const [index, input] of inputs.entries()) {
    const store = { async applyEvent(id, eventId, accountSid, operation) {
      const outcome = await operation({ state: null, started: true, restarted: false });
      return { ...outcome, duplicate: false, revision: 1, started: true, restarted: false };
    } };
    const result = await new ConversationService({ store }).process({ conversationId: ID,
      eventId: index.toString(16).padStart(64, '0'), accountSid: ACCOUNT, input });
    assert.equal(result.response.reason, 'welcome', input);
    assert.equal(result.response.type, 'menu', input);
    assert.equal(result.response.menu.nodeId, 'root', input);
    assert.equal(result.response.menu.options.length, 6, input);
  }
});

test('Phase 5: duplicate event returns stored response without reinterpreting input', async () => {
  let transitions = 0;
  const store = {
    async applyEvent() { return { duplicate: true, response: { type: 'menu', reason: 'stored' }, revision: 2 }; }
  };
  const service = new ConversationService({ store, transition(input, state) {
    transitions += 1;
    return { state, response: { type: 'menu' } };
  } });
  const result = await service.process({ conversationId: ID, eventId: EVENT, accountSid: ACCOUNT, input: '1' });
  assert.equal(result.duplicate, true);
  assert.equal(result.response.reason, 'stored');
  assert.equal(transitions, 0);
});
