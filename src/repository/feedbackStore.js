'use strict';

const { randomBytes, randomUUID } = require('node:crypto');
const { databaseError } = require('./deliveryStore');

const REFERENCE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function referenceSuffix() {
  const bytes = randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i += 1) suffix += REFERENCE_ALPHABET[bytes[i] & 31];
  return suffix;
}

function validateDraft(draft) {
  if (!draft || typeof draft !== 'object' || !['complaint','feedback'].includes(draft.submissionType) ||
      typeof draft.intakeId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(draft.intakeId) ||
      typeof draft.serviceArea !== 'string' || draft.serviceArea.length < 1 || draft.serviceArea.length > 80 ||
      typeof draft.category !== 'string' || draft.category.length < 1 || draft.category.length > 80 ||
      typeof draft.description !== 'string' || !draft.description.trim() || draft.description.length > 2000 ||
      typeof draft.consentAt !== 'string' || Number.isNaN(Date.parse(draft.consentAt)) ||
      typeof draft.privacyNoticeVersion !== 'string' || !/^\d{4}-\d{2}-\d{2}-v[1-9]\d*$/.test(draft.privacyNoticeVersion)) {
    throw new Error('INVALID_FEEDBACK_DRAFT');
  }
}

class FeedbackStore {
  constructor({ dailyLimit = 5 } = {}) {
    if (!Number.isInteger(dailyLimit) || dailyLimit < 1 || dailyLimit > 20) throw new Error('INVALID_FEEDBACK_LIMIT');
    this.dailyLimit = dailyLimit;
  }

  async createSubmission(client, { draft, conversationId, eventId }) {
    validateDraft(draft);
    if (!client || typeof client.query !== 'function' || typeof conversationId !== 'string' ||
        !/^v[1-9]\d*:[0-9a-f]{64}$/.test(conversationId) || typeof eventId !== 'string' || !/^[0-9a-f]{64}$/.test(eventId)) {
      throw new Error('INVALID_FEEDBACK_SUBMISSION');
    }
    const existing = await client.query(`SELECT reference_code,submission_type FROM feedback.submissions
      WHERE intake_id=$1 OR (conversation_id=$2 AND originating_event_id=$3)`,
    [draft.intakeId, conversationId, eventId]);
    if (existing.rows.length) return { reference: existing.rows[0].reference_code, type: existing.rows[0].submission_type, duplicate: true };
    const count = await client.query(`SELECT count(*)::integer AS count FROM feedback.submissions
      WHERE participant_reference=$1 AND created_at>=clock_timestamp()-interval '24 hours'`, [conversationId]);
    if (count.rows[0].count >= this.dailyLimit) {
      return { limited: true };
    }
    const prefix = draft.submissionType === 'complaint' ? 'C' : 'F';
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const reference = `NURU-${prefix}-${new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Nairobi' }).replace(/-/g, '')}-${referenceSuffix()}`;
      const id = randomUUID();
      const inserted = await client.query(`INSERT INTO feedback.submissions
          (id,intake_id,reference_code,submission_type,service_area,category,description,
           participant_reference,conversation_id,originating_event_id,consent_at,privacy_notice_version)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$8,$9,$10,$11)
          ON CONFLICT DO NOTHING RETURNING reference_code,submission_type`,
        [id, draft.intakeId, reference, draft.submissionType, draft.serviceArea, draft.category,
          draft.description, conversationId, eventId, draft.consentAt, draft.privacyNoticeVersion]);
      if (inserted.rows.length) {
        await client.query(`INSERT INTO feedback.status_history
          (id,submission_id,previous_status,new_status,actor_identifier,reason)
          VALUES($1,$2,NULL,'received','system:nuru','Submission received through NURU WhatsApp intake.')`,
        [randomUUID(), id]);
        return { reference: inserted.rows[0].reference_code, type: inserted.rows[0].submission_type, duplicate: false };
      }
      const duplicate = await client.query(`SELECT reference_code,submission_type FROM feedback.submissions
        WHERE intake_id=$1 OR (conversation_id=$2 AND originating_event_id=$3)`,
      [draft.intakeId, conversationId, eventId]);
      if (duplicate.rows.length) return { reference: duplicate.rows[0].reference_code,
        type: duplicate.rows[0].submission_type, duplicate: true };
    }
    throw databaseError('FEEDBACK_REFERENCE_GENERATION_FAILED');
  }

  async findLatest(client, conversationId) {
    const { rows } = await client.query(`SELECT reference_code,submission_type FROM feedback.submissions
      WHERE participant_reference=$1 ORDER BY created_at DESC LIMIT 1`, [conversationId]);
    return rows[0] ? { reference: rows[0].reference_code, type: rows[0].submission_type } : null;
  }
}

module.exports = { FeedbackStore, referenceSuffix, validateDraft };
