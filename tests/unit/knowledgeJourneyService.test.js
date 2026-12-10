'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { MENU_TREE } = require('../../src/services/conversation/config/menuTree');
const { KnowledgeJourneyService } = require('../../src/services/conversation/knowledgeJourneyService');
const { createInitialState } = require('../../src/services/conversation/navigation');
const { renderOutbound, renderOutboundMessages } = require('../../src/services/conversation/responseRenderer');
const kbService = require('../../src/services/kbService');
const { profileFor } = require('../../src/services/conversation/knowledgeJourneyProfiles');

function hooks(node, path = ['root'], found = []) {
  if (node.type === 'menu') node.children.forEach((child, index) => {
    if (child.type === 'knowledge_hook') found.push({ child, parent: node, path, selection: String(index + 1) });
    else if (child.type === 'menu') hooks(child, [...path, child.id], found);
  });
  return found;
}

test('controlled reviewer access gives every public mapping a governed interactive journey', () => {
  const service = new KnowledgeJourneyService({ previewEnabled: true });
  const mapped = hooks(MENU_TREE);
  assert.equal(mapped.length, 32);
  for (const item of mapped) {
    const state = { ...createInitialState(), currentNodeId: item.parent.id, path: item.path };
    const started = service.transition(item.selection, state);
    assert.equal(started.response.type, 'knowledge_journey_menu', item.child.id);
    assert.equal(started.state.workflow.articleId, item.child.action.articleId);
    assert.ok(started.response.options.length >= 1, item.child.id);
    const outbound = renderOutbound(started.response);
    assert.ok(outbound.interactive, item.child.id);
    const visibleOptions = outbound.interactive.kind === 'list'
      ? outbound.interactive.items.map(option => [option.item, option.description])
      : outbound.interactive.actions.map(option => [option.title]);
    for (const visible of visibleOptions.flat()) {
      assert.doesNotMatch(visible, /…|\.\.\.$/, `${item.child.id} contains a truncated menu label`);
    }
    for (const option of started.response.options) {
      const content = service.transition(`@knowledge:${option.value}`, started.state);
      assert.equal(content.response.type, 'knowledge_journey_content', `${item.child.id}:${option.value}`);
      assert.equal(content.response.content.sandboxPreview, true);
      assert.doesNotThrow(() => renderOutboundMessages(content.response));
      const back = service.transition('back', content.state);
      assert.equal(back.response.type, 'knowledge_journey_menu');
    }
  }
});

test('Biodata journey exposes documented process, evidence and unresolved limitations', () => {
  const service = new KnowledgeJourneyService({ previewEnabled: true });
  const state = { ...createInitialState(), currentNodeId: 'online-services.amendments',
    path: ['root','online-services','online-services.amendments'] };
  const menu = service.transition('1', state);
  assert.equal(menu.state.workflow.articleId, 'biodata-amendment');
  assert.equal(menu.response.message, "👤 *Biodata Amendment*\n\nNeed to correct eligible details in your KNEC examination records?\n\nI'll help you understand this service, what to prepare and how to follow the documented application process.\n\n✨ What would you like to explore?");
  assert.deepEqual(menu.response.options.map(option => option.title), [
    '📖 What it means', '✏️ Correction types', '📋 Requirements', '🗺️ Application roadmap',
    '🌐 QMIS screen guide', '🕒 Fees & timelines', '☎️ Tracking & support'
  ]);
  const outbound = renderOutbound(menu.response);
  assert.equal(outbound.kind, 'list');
  assert.equal(outbound.interactive.items.length, 7);
  const process = service.transition('@knowledge:roadmap', menu.state);
  assert.match(process.response.content.claims.join(' '), /QMIS|biodata|amendment/i);
  assert.ok(process.response.content.citations.some(item => /p5-6|section/i.test(item.locator)));
  const qmis = service.transition('@knowledge:qmis-guide', menu.state);
  assert.match(qmis.response.content.claims.join(' '), /Required List|attach|submit/i);
  assert.match(qmis.response.content.narrative.opening, /four stages/i);
  assert.match(renderOutbound(qmis.response).fallbackText, /Never share your password, OTP/i);
  const meaning = service.transition('@knowledge:meaning', menu.state);
  const meaningText = renderOutbound(meaning.response).fallbackText;
  assert.match(meaningText, /Simple example/);
  assert.match(meaningText, /misspelt|initial was omitted/i);
  assert.match(meaningText, /request for review—not an automatic change/i);
  const tracking = service.transition('@knowledge:tracking-support', menu.state);
  assert.match(tracking.response.content.claims.join(' '), /Status|email|SMS/i);
  const next = service.transition('@knowledge:next', tracking.state);
  assert.equal(next.response.content.section, '☎️ Tracking & support');
  const previous = service.transition('@knowledge:previous-topic', next.state);
  assert.equal(previous.response.content.section, '🕒 Fees & timelines');
  const topics = service.transition('@knowledge:topics', previous.state);
  assert.equal(topics.response.type, 'knowledge_journey_menu');
  const fees = service.transition('@knowledge:fees-timelines', menu.state);
  assert.ok(fees.response.content.limitations.length >= 1);
  const renderedFees = renderOutbound(fees.response).fallbackText;
  assert.match(renderedFees, /THE KENYA NATIONAL EXAMINATIONS COUNCIL/);
  assert.doesNotMatch(renderedFees, /KNEC NURU GUIDANCE/);
  assert.match(renderedFees, /Time-sensitive requirements should be confirmed/i);
  assert.doesNotMatch(renderedFees, /sandbox\s+source\s+preview|not\s+official\s+publication/i);
});

test('production policy remains fail-closed when Sandbox preview is disabled', () => {
  const service = new KnowledgeJourneyService({ previewEnabled: false });
  const state = { ...createInitialState(), currentNodeId: 'online-services.amendments',
    path: ['root','online-services','online-services.amendments'] };
  const result = service.transition('1', state);
  assert.equal(result.response.type, 'knowledge_escalation');
  assert.equal(result.state.workflow, null);
});

test('priority services use individually authored narrative journeys', () => {
  const expectations = [
    ['cert-replacement', /another original certificate/i, /lost.*damaged/i],
    ['ver-results', /employer or institution/i, /university or employer/i],
    ['foreign-equation', /evaluation of an eligible qualification/i, /overseas school qualification/i],
    ['results-query', /review a specific concern/i, /learner shown as missing a paper/i],
    ['photo-amendment', /incorrect photograph/i, /belongs to the wrong person/i]
  ];
  for (const [id, opening, example] of expectations) {
    const profile = profileFor(kbService.getArticleById(id));
    assert.ok(profile.topics.length >= 4, id);
    assert.match(profile.topics[0].narrative.opening, opening, id);
    assert.match(profile.topics[0].narrative.example, example, id);
    assert.notEqual(profile.introduction, `✨ *${kbService.getArticleById(id).title}*`, id);
  }
});

test('every public QMIS service has an individually authored narrative journey', () => {
  const qmisArticles = [
    'cert-replacement', 'ver-results', 'foreign-equation', 'biodata-amendment',
    'photo-amendment', 'results-query', 'direct-recovery',
    'professional-payment-query', 'qmis-navigation'
  ];
  for (const id of qmisArticles) {
    const profile = profileFor(kbService.getArticleById(id));
    assert.ok(profile.topics.length >= 4, id);
    assert.match(profile.introduction, /What would you like to explore/i, id);
    for (const topic of profile.topics) {
      assert.ok(topic.narrative, `${id}:${topic.id}`);
      assert.ok(topic.narrative.opening.length >= 40, `${id}:${topic.id}`);
      assert.ok(topic.narrative.next, `${id}:${topic.id}`);
    }
  }
  const qmis = profileFor(kbService.getArticleById('qmis-navigation'));
  assert.match(qmis.topics.find(topic => topic.id === 'registration').narrative.opening, /https:\/\/qmis\.knec\.ac\.ke/);
  assert.match(qmis.topics.find(topic => topic.id === 'registration').narrative.opening, /Register here/);
  assert.match(qmis.topics.find(topic => topic.id === 'login-security').narrative.opening, /Username \/ Email/);
  assert.match(qmis.topics.find(topic => topic.id === 'login-security').narrative.opening, /eCitizen/);
  assert.match(qmis.topics.find(topic => topic.id === 'tracking-support').narrative.caution, /cannot inspect your account/i);
  const payments = profileFor(kbService.getArticleById('professional-payment-query'));
  assert.match(payments.topics.find(topic => topic.id === 'safety-support').narrative.caution, /cannot receive, store or investigate/i);
});

test('service timelines preserve current commitments and unresolved starting events', () => {
  const certification = kbService.getArticleById('cert-replacement');
  const certificationTimeline = certification.claims.find(claim => claim.id === 'timeline-conflict');
  assert.equal(certificationTimeline.evidence_status, 'unresolved');
  assert.match(certificationTimeline.text, /indicative 10–15 working-day estimate/i);
  assert.match(certificationTimeline.text, /not a guaranteed completion date/i);

  const confirmation = kbService.getArticleById('ver-results');
  const confirmationTimeline = confirmation.claims.find(claim => claim.id === 'processing-clock');
  assert.equal(confirmationTimeline.evidence_status, 'supported');
  assert.match(confirmationTimeline.text, /10 working days from receipt of complete, accurate documentation/i);
  assert.doesNotMatch(confirmationTimeline.text, /10–15/);

  const equation = kbService.getArticleById('foreign-equation');
  const equationTimeline = equation.claims.find(claim => claim.id === 'processing-clock');
  assert.equal(equationTimeline.evidence_status, 'unresolved');
  assert.match(equationTimeline.text, /complete, accurate documentation/i);
  assert.match(equationTimeline.text, /receipt of payment/i);
});

test('QMIS navigation separates current public labels from historical authenticated screens', () => {
  const article = kbService.getArticleById('qmis-navigation');
  const liveLogin = article.claims.find(claim => claim.id === 'current-public-login');
  assert.equal(liveLogin.evidence_status, 'supported');
  assert.match(liveLogin.text, /Online Services Portal/);
  assert.match(liveLogin.text, /Continue with eCitizen/);
  assert.match(liveLogin.text, /public entry page only/i);

  const homeMenu = article.claims.find(claim => claim.id === 'home-menu');
  assert.equal(homeMenu.citations[0].source_id, 'qmis-manual-2018');
  assert.ok(article.unresolved_questions.some(question => /authenticated QMIS home/i.test(question)));
});
