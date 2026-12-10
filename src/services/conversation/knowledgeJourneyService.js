'use strict';

const kbService = require('../kbService');
const kbRepository = require('../../repository/kbRepository');
const { KnowledgeResolutionService } = require('./knowledgeResolutionService');
const { normalizeInput, validateState, handleInput } = require('./navigation');
const { profileFor } = require('./knowledgeJourneyProfiles');

function clear(state) { return { ...structuredClone(state), workflow: null, invalidAttempts: 0 }; }

class KnowledgeJourneyService {
  constructor({ knowledge = kbService, previewEnabled = false } = {}) {
    this.knowledge = knowledge;
    this.approved = new KnowledgeResolutionService({ knowledge });
    this.previewEnabled = previewEnabled === true;
  }

  transition(input, state) {
    validateState(state);
    const normalized = normalizeInput(input);
    if (state.workflow?.kind !== 'knowledge_journey') return this.start(input, state);
    if (['menu','main menu','main','home'].includes(normalized)) return handleInput('main menu', clear(state));
    if (['hi','hello','hey','start'].includes(normalized)) return handleInput(normalized, clear(state));
    if (normalized === 'help') return this.menu(state, state.workflow, 'Choose a topic below. This preview uses recorded source evidence and is not institutional publication approval.');
    if (['back','previous'].includes(normalized) || normalized === '@knowledge:menu') {
      if (state.workflow.view) return this.menu(state, { ...state.workflow, view: null });
      return handleInput('back', clear(state));
    }
    const article = this.knowledge.getArticleById(state.workflow.articleId);
    const profile = profileFor(article);
    let view = normalized.startsWith('@knowledge:') ? normalized.slice(11) : null;
    if (view === 'topics') return this.menu(state, { ...state.workflow, view: null });
    if (['next','previous-topic'].includes(view) && state.workflow.view) {
      const index = profile.topics.findIndex(topic => topic.id === state.workflow.view);
      const offset = view === 'next' ? 1 : -1;
      const target = index + offset;
      if (target < 0 || target >= profile.topics.length) return this.content(state, state.workflow);
      view = profile.topics[target].id;
    }
    if (!profile.topics.some(topic => topic.id === view)) return this.menu(state, state.workflow, 'Please choose one of the available service topics.');
    return this.content(state, { ...state.workflow, view });
  }

  start(input, state) {
    if (!this.previewEnabled) return this.approved.transition(input, state);
    const navigation = handleInput(input, state);
    if (navigation.response.type !== 'knowledge_lookup') return navigation;
    const article = this.knowledge.getArticleById(navigation.response.articleId);
    if (!article) return this.approved.transition(input, state);
    const workflow = { kind: 'knowledge_journey', version: 1, nodeId: navigation.response.nodeId,
      articleId: article.id, view: null };
    return this.menu(navigation.state, workflow);
  }

  menu(state, workflow, notice) {
    const article = this.knowledge.getArticleById(workflow.articleId);
    const profile = profileFor(article);
    const options = profile.topics.map(topic => ({ value: topic.id, title: topic.title,
      interactiveTitle: topic.interactiveTitle || topic.title, description: topic.description }));
    return { state: { ...structuredClone(state), workflow: { ...workflow, view: null } },
      response: { type: 'knowledge_journey_menu', title: article.title,
        verificationStatus: article.verification_status, notice, message: profile.introduction, options } };
  }

  content(state, workflow) {
    const article = this.knowledge.getArticleById(workflow.articleId);
    const sources = new Map(kbRepository.getSources().map(source => [source.id, source]));
    const profile = profileFor(article);
    const topic = profile.topics.find(item => item.id === workflow.view);
    let claims = topic.claimIds
      ? topic.claimIds.map(id => article.claims.find(claim => claim.id === id)).filter(Boolean)
      : article.claims.filter(claim => topic.kinds.includes(claim.kind));
    if (workflow.view === 'sources') claims = article.claims;
    const citations = [];
    const seen = new Set();
    for (const claim of claims) for (const citation of claim.citations) {
      const source = sources.get(citation.source_id);
      const key = `${citation.source_id}|${citation.locator}`;
      if (source && !seen.has(key)) { seen.add(key); citations.push({ title: source.title, url: source.url, locator: citation.locator }); }
    }
    const limitations = article.unresolved_questions || [];
    const topicIndex = profile.topics.findIndex(item => item.id === workflow.view);
    return { state: { ...structuredClone(state), workflow }, response: {
      type: 'knowledge_journey_content',
      content: {
        title: article.title, section: topic.title,
        claims: workflow.view === 'sources' ? [] : claims.map(claim => claim.text), citations,
        limitations: workflow.view === 'sources' || topic.showLimitations ? limitations : [],
        narrative: topic.narrative ? structuredClone(topic.narrative) : null,
        sandboxPreview: true
      },
      navigation: {
        articleId: article.id,
        currentTopicId: topic.id,
        previousTopicId: topicIndex > 0 ? profile.topics[topicIndex - 1].id : null,
        nextTopicId: topicIndex < profile.topics.length - 1 ? profile.topics[topicIndex + 1].id : null,
        topicIndexDestination: 'topics',
        availableActions: [topicIndex > 0 ? 'previous-topic' : null,
          topicIndex < profile.topics.length - 1 ? 'next' : null, 'topics'].filter(Boolean)
      }
    } };
  }
}

module.exports = { KnowledgeJourneyService };
