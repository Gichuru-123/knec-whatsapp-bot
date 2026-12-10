'use strict';

const { randomUUID } = require('node:crypto');
const { KnowledgeJourneyService } = require('./knowledgeJourneyService');
const { normalizeInput, validateState, handleInput } = require('./navigation');

const SERVICES = Object.freeze([
  ['examinations-registration', 'Exams & Registration', 'Assessment and registration services'],
  ['certificates-verification', 'Certificates & Checks', 'Certificates, confirmation and verification'],
  ['results-qualifications', 'Results & Qualifications', 'Results and qualification services'],
  ['qmis-online', 'QMIS & Online Services', 'Portal, application and online services'],
  ['ict-support', 'ICT Support', 'Workplace technology support'],
  ['general-administration', 'General Administration', 'Facilities and administration'],
  ['customer-service', 'Customer Service', 'Customer support and communication'],
  ['other', 'Other', 'Another KNEC service area']
]);
const FEEDBACK_SERVICES = Object.freeze([...SERVICES, ['not-specified', 'Not specified', 'Share feedback without selecting a service']]);
const COMPLAINT_CATEGORIES = Object.freeze([
  ['service-delay', 'Service delay', 'A service took longer than expected'],
  ['service-quality', 'Service quality', 'Quality or completeness of a service'],
  ['portal-issue', 'Portal/Application Issue', 'An online portal or application problem'],
  ['communication', 'Communication problem', 'Information or communication concern'],
  ['conduct', 'Staff/service conduct', 'Conduct experienced while seeking service'],
  ['other', 'Other concern', 'A concern not listed above']
]);
const FEEDBACK_CATEGORIES = Object.freeze([
  ['compliment', '🌟 Compliment', 'Recognise a positive experience'],
  ['suggestion', '💡 Suggestion', 'Suggest an improvement'],
  ['general', '💬 General Feedback', 'Share general feedback']
]);
const COMMANDS = new Set(['back','previous','cancel','menu','main menu','main','home','help']);

function optionRows(items) {
  return items.map(([value, title, description]) => ({ value, title, description }));
}

function promptFor(workflow, { invalid = false } = {}) {
  const common = { type: 'feedback_intake', stage: workflow.stage, submissionType: workflow.submissionType,
    commands: { back: true, mainMenu: true, help: true, cancel: true } };
  if (workflow.stage === 'privacy') {
    return { ...common, message: "Thank you for reaching out. We're here to listen. Let's record your concern so it can be reviewed.\n\n🔒 The information you submit will be stored in NURU's internal feedback register for review by authorised staff. Do not include candidate index numbers, national IDs, passwords, OTPs or private examination records.\n\nDo you consent to this information being stored for that purpose?",
      options: optionRows([['accept','Accept & Continue','I understand and consent'],['decline','Decline','Do not continue']]) };
  }
  if (workflow.stage === 'service') {
    return { ...common, message: workflow.submissionType === 'complaint'
      ? 'Which KNEC service does your complaint relate to?'
      : 'Which KNEC service does your feedback relate to? This is optional.',
    options: optionRows(workflow.submissionType === 'complaint' ? SERVICES : FEEDBACK_SERVICES) };
  }
  if (workflow.stage === 'category') {
    return { ...common, message: workflow.submissionType === 'complaint'
      ? 'What best describes your complaint?'
      : 'What type of feedback would you like to share?',
    options: optionRows(workflow.submissionType === 'complaint' ? COMPLAINT_CATEGORIES : FEEDBACK_CATEGORIES) };
  }
  if (workflow.stage === 'description') {
    const noun = workflow.submissionType === 'complaint' ? 'complaint' : 'feedback';
    return { ...common, invalid, message: `${invalid ? 'Please enter a non-empty message within the allowed length.\n\n' : ''}Please type your ${noun} in your own words. You may use multiple sentences or paragraphs.\n\n🔒 Do not include candidate index numbers, national IDs, passwords, OTPs or private examination records.` };
  }
  return { ...common, message: `Please review the details below.\n\nService: ${workflow.serviceArea}\nCategory: ${workflow.category}\n\nYour message has been captured without being rewritten. Would you like to submit your ${workflow.submissionType}?`,
    options: optionRows([['submit','✅ Submit','Save this entry in NURU’s internal register'],
      ['edit','✏️ Edit','Return to the message and make changes'],
      ['cancel','❌ Cancel','Discard this draft without submitting']]) };
}

function clearWorkflow(state) {
  return { ...structuredClone(state), workflow: null, invalidAttempts: 0 };
}

function cancelled(state, reason = 'cancelled') {
  return { state: clearWorkflow(state), response: { type: 'feedback_cancelled', reason,
    message: reason === 'declined' ? 'Your consent was not recorded, so nothing was submitted.' : 'Your draft was cancelled. Nothing was submitted.' } };
}

function selectValue(input, items) {
  const normalized = normalizeInput(input);
  const token = normalized.startsWith('@intake:') ? normalized.slice(8) : normalized;
  return items.find(([value, title]) => token === value || token === normalizeInput(title)) || null;
}

function containsRestrictedData(value) {
  return /\b(?:password|passcode|one[- ]?time password|otp|national id|identity number|index number|candidate number)\b/i.test(value);
}

class FeedbackIntakeService {
  constructor({ knowledge, knowledgePreviewEnabled = false, privacyNoticeVersion = '2026-11-28-v1', maxDescriptionLength = 2000, now = () => new Date() } = {}) {
    if (!/^\d{4}-\d{2}-\d{2}-v[1-9]\d*$/.test(privacyNoticeVersion) ||
        !Number.isInteger(maxDescriptionLength) || maxDescriptionLength < 100 || maxDescriptionLength > 2000) {
      throw new Error('INVALID_FEEDBACK_INTAKE_CONFIGURATION');
    }
    this.knowledge = new KnowledgeJourneyService({ knowledge, previewEnabled: knowledgePreviewEnabled });
    this.privacyNoticeVersion = privacyNoticeVersion;
    this.maxDescriptionLength = maxDescriptionLength;
    this.now = now;
  }

  async transition(input, state) {
    validateState(state);
    const normalized = normalizeInput(input);
    if (['hi','hello','hey','start'].includes(normalized)) return handleInput(normalized, clearWorkflow(state));
    if (state.workflow?.kind === 'feedback_intake') return this.continue(input, state);
    const navigation = await this.knowledge.transition(input, state);
    if (navigation.response.type !== 'feedback_intake_start') return navigation;
    const workflow = { kind: 'feedback_intake', version: 1, nodeId: navigation.response.nodeId,
      submissionType: navigation.response.submissionType, stage: 'privacy', intakeId: randomUUID(),
      privacyNoticeVersion: this.privacyNoticeVersion, consentAt: null, serviceArea: null,
      category: null, description: null };
    return { state: { ...structuredClone(navigation.state), workflow }, response: promptFor(workflow) };
  }

  continue(input, state) {
    const workflow = structuredClone(state.workflow);
    const normalized = normalizeInput(input);
    if (['menu','main menu','main','home'].includes(normalized)) return handleInput('main menu', clearWorkflow(state));
    if (normalized === 'cancel' || normalized === '@intake:cancel') return cancelled(state);
    if (normalized === 'help') return { state: structuredClone(state), response: promptFor(workflow) };
    if (['back','previous'].includes(normalized)) return this.back(state, workflow);

    if (workflow.stage === 'privacy') {
      if (normalized === '@intake:decline' || normalized === 'decline') return cancelled(state, 'declined');
      if (!['@intake:accept','accept','accept & continue'].includes(normalized)) {
        return { state: structuredClone(state), response: promptFor(workflow, { invalid: true }) };
      }
      workflow.consentAt = this.now().toISOString();
      workflow.stage = workflow.submissionType === 'complaint' ? 'service' : 'category';
      return { state: { ...structuredClone(state), workflow }, response: promptFor(workflow) };
    }
    if (workflow.stage === 'service') {
      const selected = selectValue(input, workflow.submissionType === 'complaint' ? SERVICES : FEEDBACK_SERVICES);
      if (!selected) return { state: structuredClone(state), response: promptFor(workflow, { invalid: true }) };
      workflow.serviceArea = selected[1];
      workflow.stage = workflow.submissionType === 'complaint' ? 'category' : 'description';
      return { state: { ...structuredClone(state), workflow }, response: promptFor(workflow) };
    }
    if (workflow.stage === 'category') {
      const selected = selectValue(input, workflow.submissionType === 'complaint' ? COMPLAINT_CATEGORIES : FEEDBACK_CATEGORIES);
      if (!selected) return { state: structuredClone(state), response: promptFor(workflow, { invalid: true }) };
      workflow.category = selected[1].replace(/^[^\p{L}\p{N}]+/u, '').trim();
      workflow.stage = workflow.submissionType === 'complaint' ? 'description' : 'service';
      return { state: { ...structuredClone(state), workflow }, response: promptFor(workflow) };
    }
    if (workflow.stage === 'description') {
      if (COMMANDS.has(normalized)) return this.back(state, workflow);
      if (typeof input !== 'string' || !input.trim() || input.length > this.maxDescriptionLength || containsRestrictedData(input)) {
        const response = promptFor(workflow, { invalid: true });
        if (typeof input === 'string' && containsRestrictedData(input)) response.message = '🔒 For your protection, remove index numbers, national IDs, passwords, OTPs and other private examination information, then send the message again.';
        return { state: structuredClone(state), response };
      }
      workflow.description = input;
      workflow.stage = 'confirm';
      return { state: { ...structuredClone(state), workflow }, response: promptFor(workflow) };
    }
    if (normalized === '@intake:edit' || normalized === 'edit') {
      workflow.stage = 'description';
      workflow.description = null;
      return { state: { ...structuredClone(state), workflow }, response: promptFor(workflow) };
    }
    if (normalized === '@intake:submit' || normalized === 'submit') {
      return { state: clearWorkflow(state), response: { type: 'feedback_submission_pending' },
        submission: { intakeId: workflow.intakeId, submissionType: workflow.submissionType,
          serviceArea: workflow.serviceArea, category: workflow.category, description: workflow.description,
          consentAt: workflow.consentAt, privacyNoticeVersion: workflow.privacyNoticeVersion } };
    }
    return { state: structuredClone(state), response: promptFor(workflow, { invalid: true }) };
  }

  back(state, workflow) {
    if (workflow.stage === 'privacy') {
      const clean = clearWorkflow(state);
      const menu = handleInput('help', clean).response.menu;
      return { state: clean, response: { type: 'menu', reason: 'back_from_intake', menu } };
    }
    if (workflow.stage === 'service') workflow.stage = workflow.submissionType === 'complaint' ? 'privacy' : 'category';
    else if (workflow.stage === 'category') workflow.stage = workflow.submissionType === 'complaint' ? 'service' : 'privacy';
    else if (workflow.stage === 'description') workflow.stage = workflow.submissionType === 'complaint' ? 'category' : 'service';
    else workflow.stage = 'description';
    return { state: { ...structuredClone(state), workflow }, response: promptFor(workflow) };
  }
}

module.exports = { FeedbackIntakeService, SERVICES, COMPLAINT_CATEGORIES, FEEDBACK_CATEGORIES, containsRestrictedData };
