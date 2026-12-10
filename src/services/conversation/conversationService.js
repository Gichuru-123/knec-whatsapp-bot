'use strict';

const { createInitialState, resolveInteractiveInput } = require('./navigation');
const { renderResponse, renderOutbound, renderOutboundMessages } = require('./responseRenderer');
const { KnowledgeResolutionService } = require('./knowledgeResolutionService');
const { FeedbackIntakeService } = require('./feedbackIntakeService');

class ConversationService {
  constructor({ store, transition, renderer = renderResponse, outboundRenderer = renderOutbound, knowledge,
    feedbackStore, feedbackOptions } = {}) {
    if (!transition) {
      const safeOptions = { ...feedbackOptions, knowledgePreviewEnabled: false };
      const resolution = feedbackStore
        ? new FeedbackIntakeService({ knowledge, ...safeOptions })
        : new KnowledgeResolutionService({ knowledge });
      transition = resolution.transition.bind(resolution);
      if (feedbackStore && feedbackOptions?.knowledgePreviewEnabled === true) {
        const preview = new FeedbackIntakeService({ knowledge, ...feedbackOptions, knowledgePreviewEnabled: true });
        this.previewTransition = preview.transition.bind(preview);
      }
    }
    if (!store || typeof store.applyEvent !== 'function' || typeof transition !== 'function' || typeof renderer !== 'function') {
      throw new Error('INVALID_CONVERSATION_SERVICE_CONFIGURATION');
    }
    this.store = store;
    this.transition = transition;
    this.renderer = renderer;
    this.outboundRenderer = outboundRenderer;
    this.feedbackStore = feedbackStore || null;
  }

  async process({ conversationId, eventId, accountSid, input, routeToken, knowledgePreviewAuthorized = false } = {}) {
    const applied = await this.store.applyEvent(conversationId, eventId, accountSid, async ({ state, started, restarted, client }) => {
      const current = state || createInitialState();
      const resolvedInput = input && typeof input === 'object' && !Array.isArray(input)
        ? resolveInteractiveInput(input.selectionId, current)
        : input;
      if (this.feedbackStore && !current.workflow && resolvedInput === '@intake:submit') {
        const receipt = await this.feedbackStore.findLatest(client, conversationId);
        if (receipt) {
          const response = { type: 'feedback_acknowledgement', reference: receipt.reference,
            submissionType: receipt.type, recovered: true };
          const outboundBody = this.renderer(response);
          return { state: current, response, outboundBody,
            outboundPayload: this.outboundRenderer(response), routeToken };
        }
      }
      const selectedTransition = knowledgePreviewAuthorized === true && this.previewTransition
        ? this.previewTransition : this.transition;
      const result = await selectedTransition(started || restarted ? 'hi' : resolvedInput, current);
      if (result.submission) {
        if (!this.feedbackStore) throw new Error('FEEDBACK_STORE_UNAVAILABLE');
        const saved = await this.feedbackStore.createSubmission(client, { draft: result.submission, conversationId, eventId });
        result.response = saved.limited
          ? { type: 'feedback_limit', message: 'For safety, this participant has reached the current 24-hour submission limit. No new submission was recorded.' }
          : { type: 'feedback_acknowledgement', reference: saved.reference,
            submissionType: saved.type, recovered: saved.duplicate };
      }
      const outboundBody = this.renderer(result.response);
      const outboundPayload = this.outboundRenderer === renderOutbound
        ? this.outboundRenderer(result.response)
        : { kind: 'text', fallbackText: outboundBody };
      const outboundMessages = this.outboundRenderer === renderOutbound
        ? renderOutboundMessages(result.response)
        : [outboundPayload];
      return { state: result.state, response: result.response, outboundBody, outboundPayload, outboundMessages, routeToken };
    });
    return {
      response: applied.response,
      duplicate: applied.duplicate,
      session: {
        revision: applied.revision,
        started: applied.started || false,
        restarted: applied.restarted || false
      }
    };
  }
}

module.exports = { ConversationService };
