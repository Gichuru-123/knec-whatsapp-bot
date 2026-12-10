const path = require('path');

// A personal .env file is for running the app locally. Automated tests run with NODE_ENV=test
// and never read it, so test results cannot depend on the developer's own machine or credentials.
if (process.env.NODE_ENV !== 'test') {
  // Local startup must be reproducible even when the parent PowerShell window
  // still contains values from an earlier run. The private .env file is the
  // authoritative local runtime configuration; tests remain isolated above.
  require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), override: true });
}

// Values that have appeared in this repository's code or examples. They are public, so they are
// rejected as credentials in every environment.
const KNOWN_PUBLIC_PLACEHOLDER_VALUES = [
  'test-verify-token-123',
  'test-app-secret-456',
  'your_verify_token_here',
  'your_app_secret_here',
  'your_access_token_here',
  'your_phone_number_id_here'
];

function validateConfig(env) {
  const errors = [];

  // Reject partial numbers, blanks, fractions and values that overflow JS/Node timers.
  function integerSetting(name, fallback, min, max = Number.MAX_SAFE_INTEGER) {
    const raw = env[name] === undefined ? String(fallback) : env[name];
    const value = Number(raw);
    if (typeof raw !== 'string' || !/^\d+$/.test(raw) || !Number.isSafeInteger(value) || value < min || value > max) {
      errors.push(`Invalid ${name}: must be a whole number from ${min} to ${max}.`);
    }
    return value;
  }

  // 1. PORT Validation
  const port = integerSetting('PORT', 3000, 1, 65535);

  // 2. NODE_ENV Validation
  const nodeEnv = env.NODE_ENV || 'development';
  const allowedEnvs = ['development', 'test', 'production'];
  if (!allowedEnvs.includes(nodeEnv)) {
    errors.push(`Invalid NODE_ENV configuration: "${env.NODE_ENV}". Must be one of: ${allowedEnvs.join(', ')}.`);
  }

  // 3. LOG_LEVEL Validation
  const logLevel = env.LOG_LEVEL || 'info';
  const allowedLogLevels = ['debug', 'info', 'warn', 'error'];
  if (!allowedLogLevels.includes(logLevel)) {
    errors.push(`Invalid LOG_LEVEL configuration: "${env.LOG_LEVEL}". Must be one of: ${allowedLogLevels.join(', ')}.`);
  }

  // 4. ALLOWED_ORIGINS Validation
  const rawOrigins = env.ALLOWED_ORIGINS || 'http://localhost:3000';
  const allowedOrigins = rawOrigins.split(',').map(o => o.trim()).filter(Boolean);
  if (allowedOrigins.length === 0) {
    errors.push(`Invalid ALLOWED_ORIGINS configuration: "${env.ALLOWED_ORIGINS}". Must contain at least one valid origin.`);
  }

  // 5. ENABLE_DEV_INSPECTION_ROUTES Validation
  let enableDevInspectionRoutes;
  if (env.ENABLE_DEV_INSPECTION_ROUTES !== undefined) {
    const val = String(env.ENABLE_DEV_INSPECTION_ROUTES).toLowerCase();
    if (val !== 'true' && val !== 'false') {
      errors.push(`Invalid ENABLE_DEV_INSPECTION_ROUTES configuration: "${env.ENABLE_DEV_INSPECTION_ROUTES}". Must be "true" or "false".`);
    }
    enableDevInspectionRoutes = val === 'true';
  } else {
    enableDevInspectionRoutes = false;
  }

  if (enableDevInspectionRoutes && !['development', 'test'].includes(nodeEnv)) {
    errors.push('ENABLE_DEV_INSPECTION_ROUTES may only be enabled for local development or tests.');
  }

  // 6. Phase 4 WhatsApp Configuration
  const whatsappProvider = typeof env.WHATSAPP_PROVIDER === 'string' ? env.WHATSAPP_PROVIDER.toLowerCase() : '';
  if (!['meta', 'mock', 'twilio'].includes(whatsappProvider)) {
    errors.push('Invalid WHATSAPP_PROVIDER: explicit selection of "meta", "mock" or "twilio" is required.');
  }

  // Strict Mock Mode Boundary: Allowed ONLY in development or test
  if (whatsappProvider === 'mock' && !['development', 'test'].includes(nodeEnv)) {
    errors.push(`Security Violation: WHATSAPP_PROVIDER="mock" is allowed ONLY in "development" or "test" environments. Current NODE_ENV="${nodeEnv}".`);
  }

  // Meta Graph API version: no built-in default. It must be set explicitly and checked against
  // Meta's list of supported versions before live use.
  const metaGraphApiVersion = env.META_GRAPH_API_VERSION || '';
  if (whatsappProvider === 'meta' && !metaGraphApiVersion) {
    errors.push('Missing META_GRAPH_API_VERSION: required when WHATSAPP_PROVIDER="meta". Set it explicitly after checking https://developers.facebook.com/docs/graph-api/changelog/versions/.');
  } else if (metaGraphApiVersion && !/^v\d+\.\d+$/.test(metaGraphApiVersion)) {
    errors.push(`Invalid META_GRAPH_API_VERSION: "${metaGraphApiVersion}". Must follow the format "vNN.N".`);
  }

  // Credentials: no fallback values in any environment.
  const whatsappVerifyToken = env.WHATSAPP_VERIFY_TOKEN || '';
  const whatsappAppSecret = env.WHATSAPP_APP_SECRET || '';
  const whatsappAccessToken = env.WHATSAPP_ACCESS_TOKEN || '';
  const whatsappPhoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID || '';

  if (['meta', 'mock'].includes(whatsappProvider) && !whatsappVerifyToken) {
    errors.push('Missing WHATSAPP_VERIFY_TOKEN: required for Meta/mock in every environment. Choose your own random string (Meta does not issue this value).');
  }
  if (whatsappProvider === 'meta' && !whatsappAppSecret) {
    errors.push('Missing WHATSAPP_APP_SECRET: required when WHATSAPP_PROVIDER="meta". For local development without Meta credentials, use WHATSAPP_PROVIDER=mock.');
  }

  // Reject publicly known placeholder values. Error messages name the setting, never its value.
  const credentialSettings = {
    WHATSAPP_VERIFY_TOKEN: whatsappVerifyToken,
    WHATSAPP_APP_SECRET: whatsappAppSecret,
    WHATSAPP_ACCESS_TOKEN: whatsappAccessToken,
    WHATSAPP_PHONE_NUMBER_ID: whatsappPhoneNumberId
  };
  for (const [name, value] of Object.entries(credentialSettings)) {
    if (typeof value !== 'string' || (value && (!value.trim() || value !== value.trim()))) {
      errors.push(`Invalid ${name}: must be a non-blank string without surrounding whitespace.`);
    }
    if (value && KNOWN_PUBLIC_PLACEHOLDER_VALUES.includes(value)) {
      errors.push(`Insecure ${name}: the configured value is a publicly known placeholder. Replace it with your own value.`);
    }
    if (nodeEnv === 'production' && /(?:^test[-_]|^fake[-_]|fixture|not-a-secret|^your[_-])/i.test(value)) {
      errors.push(`Insecure ${name}: test fixtures and example values cannot be used in production.`);
    }
  }

  // Strict Fail-Fast Validation for Production Meta Credentials
  if (nodeEnv === 'production' && whatsappProvider === 'meta') {
    if (!whatsappAccessToken) errors.push('Production Configuration Error: WHATSAPP_ACCESS_TOKEN is required in production.');
    if (!whatsappPhoneNumberId) errors.push('Production Configuration Error: WHATSAPP_PHONE_NUMBER_ID is required in production.');
  }

  // Meta Outbound Request Timeout (in ms)
  const metaRequestTimeoutMs = integerSetting('META_REQUEST_TIMEOUT_MS', 10000, 100, 2147483647);

  // Webhook JSON Body Size Limit (applies to the webhook only; other routes are limited to 10kb)
  const webhookBodyLimit = env.WEBHOOK_BODY_LIMIT === undefined ? '100kb' : env.WEBHOOK_BODY_LIMIT;
  const bodyMatch = typeof webhookBodyLimit === 'string' && /^(\d+)(b|kb|mb)$/i.exec(webhookBodyLimit);
  const bodyBytes = bodyMatch && Number(bodyMatch[1]) * ({ b: 1, kb: 1024, mb: 1048576 }[bodyMatch[2].toLowerCase()]);
  if (!bodyMatch || !Number.isSafeInteger(bodyBytes) || bodyBytes < 1) {
    errors.push(`Invalid WEBHOOK_BODY_LIMIT: "${webhookBodyLimit}". Must be a whole number followed by b, kb or mb (e.g. "100kb").`);
  }

  // Number of proxies/tunnels in front of the app. 0 (default) = trust none.
  const trustProxyHops = integerSetting('TRUST_PROXY_HOPS', 0, 0, 10);
  if (enableDevInspectionRoutes && nodeEnv === 'development' && trustProxyHops > 0) {
    errors.push('ENABLE_DEV_INSPECTION_ROUTES must be disabled when TRUST_PROXY_HOPS is greater than 0.');
  }

  // 7. Rate Limit Configuration
  const rateLimitWindowMs = integerSetting('WEBHOOK_RATE_LIMIT_WINDOW_MS', 60000, 1000, 2147483647);
  const rateLimitMax = integerSetting('WEBHOOK_RATE_LIMIT_MAX', 100, 1);
  const feedback = Object.freeze({
    maxDescriptionLength: integerSetting('FEEDBACK_DESCRIPTION_MAX_LENGTH', 2000, 100, 2000),
    dailyLimit: integerSetting('FEEDBACK_SUBMISSION_DAILY_LIMIT', 5, 1, 20),
    privacyNoticeVersion: env.FEEDBACK_PRIVACY_NOTICE_VERSION || '2026-11-28-v1',
    knowledgePreviewEnabled: env.KNOWLEDGE_SANDBOX_PREVIEW_ENABLED === 'true',
    knowledgePreviewReviewers: Object.freeze([])
  });
  if (!['false','true'].includes(env.KNOWLEDGE_SANDBOX_PREVIEW_ENABLED || 'false')) {
    errors.push('KNOWLEDGE_SANDBOX_PREVIEW_ENABLED must be false or true.');
  }
  if (!/^\d{4}-\d{2}-\d{2}-v[1-9]\d*$/.test(feedback.privacyNoticeVersion)) {
    errors.push('Invalid FEEDBACK_PRIVACY_NOTICE_VERSION: expected YYYY-MM-DD-vN.');
  }

  // Sandbox is explicit and isolated from the default offline protocol mode.
  let twilioSettings;
  let delivery;
  let conversation;
  if (whatsappProvider === 'twilio') {
    const mode = env.TWILIO_MODE || 'offline';
    const sandbox = mode === 'sandbox' && nodeEnv === 'development';
    if (!['offline', 'sandbox'].includes(mode) || (!sandbox && (nodeEnv !== 'test' || mode !== 'offline'))) errors.push('Offline Twilio is restricted to NODE_ENV=test; Sandbox requires explicit development configuration.');
    function required(name, pattern) {
      const value = env[name];
      if (typeof value !== 'string' || !value || value !== value.trim() || (pattern && !pattern.test(value))) {
        errors.push(`Invalid ${name}: a correctly formatted explicit value is required.`);
      }
      return value;
    }
    function endpoint(name, expectedPath) {
      const value = required(name);
      try {
        const parsed = new URL(value);
        // Preserve the original string; reject forms that URL() would silently repair.
        const parts = /^https:\/\/[^/?#]+(\/[^#]*)$/.exec(value);
        if (!parts || /[\s\\]/.test(value) || [...value].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127) || /%(?![\da-fA-F]{2})/.test(value) ||
            parsed.username || parsed.password || parsed.hash || parts[1].split('?')[0] !== expectedPath) {
          throw new Error('Invalid endpoint');
        }
        return { url: value, target: parts[1] };
      } catch {
        errors.push(`Invalid ${name}: an HTTPS URL with the expected route and no credentials or fragment is required.`);
        return {};
      }
    }
    const addressPattern = /^whatsapp:\+[1-9]\d{0,14}$/;
    function recipientAllowlist() {
      const raw = env.TWILIO_TEST_RECIPIENTS;
      if (raw === undefined) return [required('TWILIO_TEST_RECIPIENT', addressPattern)];
      if (typeof raw !== 'string' || !raw || raw !== raw.trim()) {
        errors.push('Invalid TWILIO_TEST_RECIPIENTS: a non-empty comma-separated allowlist is required.');
        return [];
      }
      const values = raw.split(',').map(value => value.trim());
      if (values.length < 1 || values.length > 5 || values.some(value => !addressPattern.test(value)) || new Set(values).size !== values.length) {
        errors.push('Invalid TWILIO_TEST_RECIPIENTS: provide 1 to 5 unique WhatsApp addresses.');
      }
      return values;
    }
    const recipients = recipientAllowlist();
    let knowledgePreviewReviewers = [];
    if (feedback.knowledgePreviewEnabled) {
      const rawReviewers = env.KNOWLEDGE_SANDBOX_REVIEWERS;
      if (typeof rawReviewers !== 'string' || !rawReviewers || rawReviewers !== rawReviewers.trim()) {
        errors.push('KNOWLEDGE_SANDBOX_REVIEWERS is required when Sandbox preview is enabled.');
      } else {
        knowledgePreviewReviewers = rawReviewers.split(',').map(value => value.trim());
        if (knowledgePreviewReviewers.length > 5 || knowledgePreviewReviewers.some(value => !addressPattern.test(value)) ||
            new Set(knowledgePreviewReviewers).size !== knowledgePreviewReviewers.length ||
            knowledgePreviewReviewers.some(value => !recipients.includes(value))) {
          errors.push('KNOWLEDGE_SANDBOX_REVIEWERS must contain 1 to 5 unique configured test recipients.');
        }
      }
    }
    const live = env.TWILIO_LIVE_SEND_ENABLED;
    if (!sandbox && live !== undefined && live !== 'false') errors.push('TWILIO_LIVE_SEND_ENABLED must be false outside Sandbox mode.');
    if (sandbox) {
      if (env.TWILIO_DELIVERY_ENABLED !== 'true' || !['false','true'].includes(live) || enableDevInspectionRoutes) errors.push('Sandbox requires explicit delivery/live settings and disabled inspection.');
      const databaseUrl = required('DATABASE_URL');
      try { require('../repository/deliveryStore').connectionOptions(databaseUrl); }
      catch { errors.push('Invalid DATABASE_URL configuration.'); }
      const secretHex = required('TWILIO_CONVERSATION_SECRET', /^[a-fA-F0-9]{64}$/);
      delivery = Object.freeze({ databaseUrl, secret: /^[a-fA-F0-9]{64}$/.test(secretHex || '') ? Buffer.from(secretHex, 'hex') : Buffer.alloc(0),
        version: integerSetting('TWILIO_CONVERSATION_KEY_VERSION', 1, 1),
        runId: required('TWILIO_SANDBOX_RUN_ID', /^[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}$/),
        maxAttempts: integerSetting('TWILIO_SANDBOX_MAX_ATTEMPTS', 0, 0, 10) });
      const conversationEnabled = env.TWILIO_CONVERSATION_ENABLED === 'true';
      if (!['false','true'].includes(env.TWILIO_CONVERSATION_ENABLED || 'false')) errors.push('TWILIO_CONVERSATION_ENABLED must be false or true.');
      conversation = Object.freeze({ enabled: conversationEnabled,
        ttlSeconds: integerSetting('TWILIO_CONVERSATION_TTL_SECONDS', 86400, 60, 2592000),
        pollIntervalMs: integerSetting('TWILIO_CONVERSATION_POLL_MS', 1000, 100, 60000) });
    }
    twilioSettings = Object.freeze({
      mode,
      accountSid: required('TWILIO_ACCOUNT_SID', /^AC[\da-fA-F]{32}$/),
      authToken: required('TWILIO_AUTH_TOKEN'),
      from: required('TWILIO_WHATSAPP_FROM', addressPattern),
      recipient: recipients[0],
      recipients: Object.freeze([...recipients]),
      inbound: Object.freeze(endpoint('TWILIO_INBOUND_WEBHOOK_URL', '/api/v1/webhook/twilio/whatsapp')),
      status: Object.freeze(endpoint('TWILIO_STATUS_CALLBACK_URL', '/api/v1/webhook/twilio/status')),
      timeoutMs: integerSetting('TWILIO_REQUEST_TIMEOUT_MS', 10000, 100, 30000),
      liveSendEnabled: sandbox && live === 'true',
      openSandboxParticipants: sandbox && conversation?.enabled === true,
      knowledgePreviewReviewers: Object.freeze([...knowledgePreviewReviewers])
    });
    if (feedback.knowledgePreviewEnabled && !sandbox) {
      errors.push('KNOWLEDGE_SANDBOX_PREVIEW_ENABLED is restricted to the development Twilio Sandbox.');
    }
  }
  if (feedback.knowledgePreviewEnabled && whatsappProvider !== 'twilio') {
    errors.push('KNOWLEDGE_SANDBOX_PREVIEW_ENABLED requires the development Twilio Sandbox.');
  }

  if (errors.length > 0) {
    throw new Error(`Configuration Error:\n - ${errors.join('\n - ')}`);
  }

  return {
    port,
    nodeEnv,
    logLevel,
    allowedOrigins,
    enableDevInspectionRoutes,
    whatsappProvider,
    metaGraphApiVersion,
    whatsappVerifyToken,
    whatsappAppSecret,
    whatsappAccessToken,
    whatsappPhoneNumberId,
    metaRequestTimeoutMs,
    webhookBodyLimit,
    trustProxyHops,
    rateLimitWindowMs,
    rateLimitMax,
    twilio: twilioSettings,
    delivery,
    conversation,
    feedback: Object.freeze({ ...feedback, knowledgePreviewReviewers: Object.freeze([...(twilioSettings?.knowledgePreviewReviewers || [])]) })
  };
}

const config = validateConfig(process.env);

// Exposed (non-enumerable, so it never appears when the config is listed or logged) so that tests can
// validate explicit settings without reloading this module or reading a developer's .env file.
Object.defineProperty(config, 'validateConfig', { value: validateConfig, enumerable: false });

module.exports = config;
