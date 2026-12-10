'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildList, buildQuickReply, buildMenuQuickReply, validateList, validateQuickReply } = require('../../src/services/conversation/interactivePayload');
const { createInitialState, handleInput, resolveInteractiveInput } = require('../../src/services/conversation/navigation');
const { renderOutbound, renderOutboundMessages } = require('../../src/services/conversation/responseRenderer');
const { KnowledgeJourneyService } = require('../../src/services/conversation/knowledgeJourneyService');

test('NURU main menu produces one valid six-option list with stable identifiers', () => {
  const outbound = renderOutbound(handleInput('hi', createInitialState()).response);
  assert.equal(outbound.kind, 'list');
  assert.equal(outbound.interactive.items.length, 6);
  assert.equal(outbound.interactive.button, 'VIEW SERVICES');
  assert.equal(outbound.interactive.items[0].id, 'nuru:select:registration');
  assert.equal(resolveInteractiveInput(outbound.interactive.items[0].id, createInitialState()), '1');
  for (const item of outbound.interactive.items) {
    assert.ok(item.item.length <= 24);
    assert.ok(item.description.length <= 72);
  }
  assert.equal(outbound.interactive.items[0].item, '📝 Exams & Registration');
});

test('list and quick-reply builders enforce provider limits', () => {
  const menu = { options: Array.from({ length: 11 }, (_, index) => ({ nodeId: `node-${index}`, title: `Option ${index}` })) };
  assert.equal(buildList(menu, 'Choose'), null);
  assert.throws(() => validateList({ kind: 'list', body: 'x', button: 'Open', items: [{ item: 'x'.repeat(25), id: 'a', description: 'd' }] }));
  assert.throws(() => validateQuickReply({ kind: 'quick-reply', body: 'x', actions: Array.from({ length: 4 }, (_, i) => ({ title: `B${i}`, id: `b${i}` })) }));
  const quick = buildQuickReply('Choose', ['BACK', 'MAIN MENU', 'HELP']);
  assert.equal(quick.actions.length, 3);
  assert.deepEqual(quick.actions.map(action => action.id), ['nuru:command:back', 'nuru:command:main-menu', 'nuru:command:help']);
  const compact = buildMenuQuickReply({ options: [{ nodeId: 'one', title: 'Lost Certificate', emoji: '📜' },
    { nodeId: 'two', title: 'Lost documents', emoji: '📂' }] }, 'Choose');
  assert.equal(compact.kind, 'quick-reply');
  assert.deepEqual(compact.actions.map(action => action.id), ['nuru:select:one', 'nuru:select:two']);
  assert.ok(compact.actions.every(action => action.title.length <= 20));
});

test('interactive identifiers cannot jump outside the current menu', () => {
  assert.throws(() => resolveInteractiveInput('nuru:select:registration.kcse', createInitialState()), /INVALID_INTERACTIVE_SELECTION/);
  assert.throws(() => resolveInteractiveInput('nuru:command:admin', createInitialState()), /INVALID_INTERACTIVE_SELECTION/);
  assert.equal(resolveInteractiveInput('nuru:command:help', createInitialState()), 'help');
});

test('every fixed menu transition is interactive and BACK and MAIN MENU work at every depth', () => {
  const visited = new Set();
  const walk = (state, response) => {
    assert.equal(response.type, 'menu');
    if (visited.has(response.menu.nodeId)) return;
    visited.add(response.menu.nodeId);
    const outbound = renderOutbound(response);
    assert.ok(['list', 'quick-reply'].includes(outbound.kind));
    assert.doesNotMatch(outbound.fallbackText, /\*\d+\.\*/);
    if (state.currentNodeId !== 'root') {
      const backed = handleInput(resolveInteractiveInput('nuru:command:back', state), state);
      assert.equal(backed.response.type, 'menu');
      const main = handleInput(resolveInteractiveInput('nuru:command:main-menu', state), state);
      assert.equal(main.state.currentNodeId, 'root');
      assert.deepEqual(main.state.path, ['root']);
    }
    for (const option of response.menu.options) {
      const selected = handleInput(resolveInteractiveInput(`nuru:select:${option.nodeId}`, state), state);
      if (selected.response.type === 'menu') walk(selected.state, selected.response);
    }
  };
  const initial = createInitialState();
  walk(initial, handleInput('hi', initial).response);
  assert.equal(visited.size, 11);
});

test('unrecognised text in an active session preserves state and resends its interactive menu', () => {
  const initial = createInitialState();
  const qmis = handleInput('2', initial);
  const invalid = handleInput('unfamiliar free text', qmis.state);
  assert.equal(invalid.state.currentNodeId, 'online-services');
  assert.deepEqual(invalid.state.path, ['root', 'online-services']);
  const outbound = renderOutbound(invalid.response);
  assert.equal(outbound.kind, 'list');
  assert.equal(outbound.interactive.items.length, 9);
});

test('Biodata uses a native seven-topic list and native journey navigation controls', () => {
  const service = new KnowledgeJourneyService({ previewEnabled: true });
  const state = { ...createInitialState(), currentNodeId: 'online-services.amendments',
    path: ['root','online-services','online-services.amendments'] };
  const menu = service.transition('1', state);
  const list = renderOutbound(menu.response);
  assert.equal(list.kind, 'list');
  assert.equal(list.interactive.items.length, 7);
  assert.deepEqual(list.interactive.items.map(item => item.id), [
    'nuru:knowledge:meaning','nuru:knowledge:correction-types','nuru:knowledge:requirements',
    'nuru:knowledge:roadmap','nuru:knowledge:qmis-guide','nuru:knowledge:fees-timelines',
    'nuru:knowledge:tracking-support'
  ]);
  const content = service.transition('@knowledge:meaning', menu.state);
  const messages = renderOutboundMessages(content.response);
  assert.equal(messages.length, 2);
  assert.equal(messages[0].kind, 'text');
  assert.doesNotMatch(messages[0].fallbackText, /PREVIOUS|ALL TOPICS/);
  const controls = messages[1];
  assert.equal(controls.kind, 'quick-reply');
  assert.deepEqual(controls.interactive.actions.map(action => action.id), [
    'nuru:knowledge-nav:biodata-amendment:meaning:next',
    'nuru:knowledge-nav:biodata-amendment:meaning:topics'
  ]);
  assert.equal(controls.interactive.body, '🧭 Navigate this guide');
});
