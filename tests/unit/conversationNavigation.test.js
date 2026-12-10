'use strict';

const assert = require('assert');
const test = require('node:test');

const { MENU_TREE } = require('../../src/services/conversation/config/menuTree');
const {
  buildMenuIndex
} = require('../../src/services/conversation/config/menuIndex');

const {
  STATE_VERSION,
  MAX_INPUT_LENGTH,
  createInitialState,
  normalizeInput,
  validateState,
  renderMenu,
  handleInput,
  resolveInteractiveInput
} = require('../../src/services/conversation/navigation');

test('knowledge navigation controls are bound to the article and currently displayed topic', () => {
  const state = createInitialState();
  state.workflow = { kind: 'knowledge_journey', articleId: 'biodata-amendment', view: 'meaning' };
  assert.strictEqual(resolveInteractiveInput(
    'nuru:knowledge-nav:biodata-amendment:meaning:next', state), '@knowledge:next');
  assert.throws(() => resolveInteractiveInput(
    'nuru:knowledge-nav:biodata-amendment:requirements:next', state), /INVALID_INTERACTIVE_SELECTION/);
  assert.throws(() => resolveInteractiveInput(
    'nuru:knowledge-nav:another-article:meaning:next', state), /INVALID_INTERACTIVE_SELECTION/);
});

test('Phase 5: restructured menu tree validates and contains 47 nodes', () => {
  const index = buildMenuIndex(MENU_TREE);

  assert.strictEqual(index.rootId, 'root');
  assert.strictEqual(index.size(), 47);
});

test('NURU emoji system: every selectable node has one explicit contextual icon', () => {
  const visit = node => {
    for (const child of node.children || []) {
      assert.strictEqual(typeof child.emoji, 'string', `${child.id} requires an emoji`);
      assert.ok(child.emoji.length >= 1 && child.emoji.length <= 4, `${child.id} emoji must be concise`);
      assert.ok(child.emoji.trim() === child.emoji, `${child.id} emoji must not contain padding`);
      if (child.children) visit(child);
    }
  };
  visit(MENU_TREE);
});

test('NURU emoji system: all main categories and deep TVET branches remain navigable', () => {
  const journey = selections => {
    let state = createInitialState();
    let result;
    for (const selection of selections) {
      result = handleInput(String(selection), state);
      state = result.state;
    }
    return result;
  };
  assert.strictEqual(journey([1, 1]).response.articleId, 'reg-kcse');
  assert.strictEqual(journey([2, 1, 1]).response.articleId, 'cert-replacement');
  assert.strictEqual(journey([2, 1, 2]).response.articleId, 'ver-results');
  assert.strictEqual(journey([2, 3]).response.articleId, 'results-query');
  assert.strictEqual(journey([2, 6]).response.articleId, 'qmis-navigation');
  assert.strictEqual(journey([4, 1]).response.articleId, 'faq-general');
  assert.strictEqual(journey([5]).response.type, 'placeholder');
  assert.strictEqual(journey([1, 6, 2, 1]).response.articleId, 'tvet-business-stage-i');
  assert.strictEqual(journey([1, 6, 3, 1]).response.articleId, 'tvet-technical-artisan');
  assert.strictEqual(journey([1, 6, 4, 1]).response.articleId, 'tvet-series-2026-11');
});

test('Phase 5: initial state starts safely at root', () => {
  const state = createInitialState();

  assert.deepStrictEqual(state, {
    version: STATE_VERSION,
    currentNodeId: 'root',
    path: ['root'],
    invalidAttempts: 0,
    workflow: null
  });
});

test('Phase 5: root menu exposes six coherent top-level options', () => {
  const menu = renderMenu(MENU_TREE);

  assert.strictEqual(menu.nodeId, 'root');
  assert.strictEqual(menu.options.length, 6);
  assert.strictEqual(menu.commands.back, false);
  assert.strictEqual(menu.commands.mainMenu, true);
  assert.strictEqual(menu.commands.help, true);
  assert.deepStrictEqual(menu.options.map(option => option.title), [
    'Examinations & Registration',
    'QMIS Applications & Queries',
    'Complaints & Feedback',
    'Information & Support',
    'ICT Support & Fault Reporting',
    'General Administration (GA) — Coming Soon'
  ]);
  assert.deepStrictEqual(menu.options.map(option => option.emoji), ['📝', '🌐', '📩', 'ℹ️', '💻', '🏢']);
});

test('Phase 5: supports arbitrary-depth parent-child navigation', () => {
  let state = createInitialState();

  let result = handleInput('1', state);
  assert.strictEqual(result.state.currentNodeId, 'registration');
  assert.strictEqual(result.response.menu.title, 'Examinations & Registration');

  state = result.state;

  result = handleInput('6', state);
  assert.strictEqual(
    result.state.currentNodeId,
    'registration.business-technical'
  );
  assert.strictEqual(
    result.response.menu.title,
    'Business & Technical Examinations'
  );

  state = result.state;

  result = handleInput('2', state);
  assert.strictEqual(
    result.state.currentNodeId,
    'registration.business-technical.business'
  );
  assert.strictEqual(
    result.response.menu.title,
    'Business Examinations'
  );
});

test('Phase 5: deep leaf emits knowledge hook without serving KB answer', () => {
  let state = createInitialState();

  state = handleInput('1', state).state;
  state = handleInput('6', state).state;
  state = handleInput('2', state).state;

  const result = handleInput('2', state);

  assert.strictEqual(result.response.type, 'knowledge_lookup');
  assert.strictEqual(
    result.response.articleId,
    'tvet-business-stage-ii'
  );

  assert.strictEqual(
    result.state.currentNodeId,
    'registration.business-technical.business'
  );

  assert.match(
    result.response.message,
    /Phase 6/
  );
});

test('Phase 5: knowledge hook does not mutate navigation path', () => {
  let state = createInitialState();

  state = handleInput('1', state).state;

  const before = [...state.path];
  const result = handleInput('1', state);

  assert.strictEqual(result.response.type, 'knowledge_lookup');
  assert.deepStrictEqual(result.state.path, before);
});

test('Phase 5: BACK returns to immediate parent', () => {
  let state = createInitialState();

  state = handleInput('1', state).state;
  state = handleInput('6', state).state;

  const result = handleInput('back', state);

  assert.strictEqual(
    result.state.currentNodeId,
    'registration'
  );

  assert.strictEqual(
    result.response.reason,
    'back'
  );
});

test('Phase 5: BACK at root remains safely at root', () => {
  const result = handleInput(
    'back',
    createInitialState()
  );

  assert.strictEqual(result.state.currentNodeId, 'root');
  assert.strictEqual(
    result.response.reason,
    'already_at_root'
  );
});

test('Phase 5: MAIN MENU resets a deep conversation', () => {
  let state = createInitialState();

  state = handleInput('1', state).state;
  state = handleInput('6', state).state;
  state = handleInput('2', state).state;

  const result = handleInput('main menu', state);

  assert.deepStrictEqual(
    result.state.path,
    ['root']
  );

  assert.strictEqual(
    result.state.currentNodeId,
    'root'
  );
});

test('Phase 5: HOME alias returns to main menu', () => {
  let state = createInitialState();

  state = handleInput('1', state).state;

  const result = handleInput('home', state);

  assert.strictEqual(result.state.currentNodeId, 'root');
});

test('NURU: greeting aliases and whitespace variants produce first-time welcome while MAIN MENU stays concise', () => {
  for (const input of ['Hi', 'Hello', 'Hey', 'Start', '  hI  ', '\u200BHELLO\u200B']) {
    const result = handleInput(input, createInitialState());
    assert.strictEqual(result.response.reason, 'welcome');
    assert.strictEqual(result.state.currentNodeId, 'root');
  }
  assert.strictEqual(handleInput('MAIN MENU', createInitialState()).response.reason, 'main_menu');
});

test('NURU: greeting resets submenu and invalid-attempt state', () => {
  const submenu = handleInput('1', createInitialState()).state;
  const invalid = handleInput('99', submenu).state;
  const result = handleInput(' Hi ', invalid);
  assert.equal(result.response.reason, 'welcome');
  assert.deepEqual(result.state, createInitialState());
});

test('Phase 5: HELP works without changing current menu', () => {
  let state = createInitialState();

  state = handleInput('1', state).state;

  const result = handleInput('help', state);

  assert.strictEqual(result.response.type, 'help');
  assert.match(result.response.message, /0719 093 000/);
  assert.match(result.response.message, /telephone assistance/i);
  assert.match(result.response.message, /WhatsApp availability is not established/i);
  assert.strictEqual(
    result.state.currentNodeId,
    'registration'
  );

  assert.strictEqual(
    result.response.menu.nodeId,
    'registration'
  );
});

test('Phase 5: first invalid input allows one retry', () => {
  const result = handleInput(
    '99',
    createInitialState()
  );

  assert.strictEqual(result.response.type, 'invalid');
  assert.strictEqual(result.response.retryAllowed, true);
  assert.strictEqual(result.state.invalidAttempts, 1);
});

test('Phase 5: second invalid input triggers safe fallback hook', () => {
  let state = createInitialState();

  state = handleInput('99', state).state;
  const result = handleInput('99', state);

  assert.strictEqual(result.response.type, 'fallback');
  assert.strictEqual(result.response.retryAllowed, false);
  assert.strictEqual(
    result.response.escalationRequired,
    true
  );

  assert.strictEqual(result.state.invalidAttempts, 0);
});

test('Phase 5: valid input resets invalid-attempt counter', () => {
  let state = createInitialState();

  state = handleInput('99', state).state;

  const result = handleInput('1', state);

  assert.strictEqual(result.state.invalidAttempts, 0);
  assert.strictEqual(
    result.state.currentNodeId,
    'registration'
  );
});

test('Phase 5: empty input is handled safely', () => {
  const result = handleInput(
    '',
    createInitialState()
  );

  assert.strictEqual(result.response.type, 'invalid');
});

test('Phase 5: non-string input is handled safely', () => {
  const result = handleInput(
    null,
    createInitialState()
  );

  assert.strictEqual(result.response.type, 'invalid');
});

test('Phase 5: oversized input is rejected safely', () => {
  const oversized = 'x'.repeat(MAX_INPUT_LENGTH + 1);

  const result = handleInput(
    oversized,
    createInitialState()
  );

  assert.strictEqual(result.response.type, 'invalid');
});

test('Phase 5: input normalization is deterministic', () => {
  assert.strictEqual(
    normalizeInput('  MAIN    MENU  '),
    'main menu'
  );

  assert.strictEqual(
    normalizeInput('  Help '),
    'help'
  );
});

test('Phase 5: exact menu title may be used as selection', () => {
  const result = handleInput(
    'Examinations & Registration',
    createInitialState()
  );

  assert.strictEqual(
    result.state.currentNodeId,
    'registration'
  );
});

test('Phase 5: GA is a controlled placeholder only', () => {
  const result = handleInput(
    '6',
    createInitialState()
  );

  assert.strictEqual(result.response.type, 'placeholder');

  assert.strictEqual(
    result.response.nodeId,
    'general-administration'
  );

  assert.match(
    result.response.message,
    /General Administration \(GA\)/i
  );
  assert.match(result.response.message, /no report has been submitted/i);
  assert.match(result.response.message, /no reference number has been issued/i);

  assert.strictEqual(result.response.returnTo, 'root');
  assert.strictEqual(result.state.currentNodeId, 'root');

  assert.deepStrictEqual(
    result.state.path,
    ['root']
  );
});

test('NURU: ICT and GA remain separate safe Coming Soon services', () => {
  const ict = handleInput('5', createInitialState());
  const ga = handleInput('6', createInitialState());
  assert.equal(ict.response.nodeId, 'ict-support');
  assert.match(ict.response.message, /service is not active yet/i);
  assert.match(ict.response.message, /no report has been submitted/i);
  assert.equal(ga.response.nodeId, 'general-administration');
  assert.match(ga.response.message, /facility faults/i);
  assert.match(ga.response.message, /no reference number has been issued/i);
  assert.notEqual(ict.response.message, ga.response.message);
});

test('Phase 5: corrupt state with unknown node is rejected', () => {
  const state = {
    version: STATE_VERSION,
    currentNodeId: 'does-not-exist',
    path: ['root', 'does-not-exist'],
    invalidAttempts: 0
  };

  assert.throws(
    () => validateState(state),
    /unknown menu node/
  );
});

test('Phase 5: corrupt state with invalid parent-child path is rejected', () => {
  const state = {
    version: STATE_VERSION,
    currentNodeId: 'certificates',
    path: ['root', 'registration', 'certificates'],
    invalidAttempts: 0
  };

  assert.throws(
    () => validateState(state),
    /invalid parent-child relationship/
  );
});

test('Phase 5: state cannot terminate on a knowledge-hook node', () => {
  const state = {
    version: STATE_VERSION,
    currentNodeId: 'registration.kcse',
    path: ['root', 'registration', 'registration.kcse'],
    invalidAttempts: 0
  };

  assert.throws(
    () => validateState(state),
    /current node must reference a menu node/
  );
});

test('Phase 5: unsupported state version is rejected', () => {
  const state = {
    version: 999,
    currentNodeId: 'root',
    path: ['root'],
    invalidAttempts: 0
  };

  assert.throws(
    () => validateState(state),
    /Unsupported conversation state version/
  );
});

test('Phase 5: menu index identifies deep parent correctly', () => {
  const index = buildMenuIndex(MENU_TREE);

  const parent = index.getParent(
    'registration.business-technical.business.stage-ii'
  );

  assert.ok(parent);

  assert.strictEqual(
    parent.id,
    'registration.business-technical.business'
  );
});

test('Phase 5: duplicate node IDs are rejected by configuration validator', () => {
  const badTree = {
    id: 'root',
    type: 'menu',
    title: 'Root',
    children: [
      {
        id: 'duplicate',
        type: 'placeholder',
        title: 'One',
        message: 'One',
        returnTo: 'root'
      },
      {
        id: 'duplicate',
        type: 'placeholder',
        title: 'Two',
        message: 'Two',
        returnTo: 'root'
      }
    ]
  };

  assert.throws(
    () => buildMenuIndex(badTree),
    /Duplicate menu node id/
  );
});

test('Phase 5: broken placeholder target is rejected', () => {
  const badTree = {
    id: 'root',
    type: 'menu',
    title: 'Root',
    children: [
      {
        id: 'placeholder',
        type: 'placeholder',
        title: 'Placeholder',
        message: 'Coming soon',
        returnTo: 'missing-node'
      }
    ]
  };

  assert.throws(
    () => buildMenuIndex(badTree),
    /returnTo target does not exist/
  );
});

test('Phase 5: menu node without children is rejected', () => {
  const badTree = {
    id: 'root',
    type: 'menu',
    title: 'Root',
    children: [
      {
        id: 'empty-menu',
        type: 'menu',
        title: 'Empty Menu',
        children: []
      }
    ]
  };

  assert.throws(
    () => buildMenuIndex(badTree),
    /must contain children/
  );
});
