'use strict';
/**
 * Test-only configuration fixtures, loaded by `npm test` (via --require) before any test file runs.
 *
 * - Sets NODE_ENV=test, so src/config never reads the developer's personal .env file.
 * - Sets every configuration value explicitly, so test results are the same on every machine.
 *
 * These values are deliberately public and are NOT secrets. They exist only for automated tests
 * and must never be copied into a .env file or used to run the application.
 */
const TEST_ENV = {
  NODE_ENV: 'test',
  PORT: '3000',
  LOG_LEVEL: 'info',
  ALLOWED_ORIGINS: 'http://localhost:3000',
  ENABLE_DEV_INSPECTION_ROUTES: 'true',
  WHATSAPP_PROVIDER: 'meta',
  META_GRAPH_API_VERSION: 'v26.0',
  WHATSAPP_VERIFY_TOKEN: 'test-fixture-verify-token-not-a-secret',
  WHATSAPP_APP_SECRET: 'test-fixture-app-secret-not-a-secret',
  WHATSAPP_ACCESS_TOKEN: '',
  WHATSAPP_PHONE_NUMBER_ID: '',
  META_REQUEST_TIMEOUT_MS: '10000',
  WEBHOOK_BODY_LIMIT: '100kb',
  WEBHOOK_RATE_LIMIT_WINDOW_MS: '60000',
  WEBHOOK_RATE_LIMIT_MAX: '100',
  TRUST_PROXY_HOPS: '0',
  TWILIO_ACCOUNT_SID: '',
  TWILIO_AUTH_TOKEN: '',
  TWILIO_WHATSAPP_FROM: '',
  TWILIO_INBOUND_WEBHOOK_URL: '',
  TWILIO_STATUS_CALLBACK_URL: '',
  TWILIO_REQUEST_TIMEOUT_MS: '10000',
  TWILIO_LIVE_SEND_ENABLED: 'false',
  TWILIO_TEST_RECIPIENT: '',
  TWILIO_MODE: 'offline',
  TWILIO_DELIVERY_ENABLED: 'false',
  TWILIO_CONVERSATION_SECRET: '',
  TWILIO_CONVERSATION_KEY_VERSION: '1',
  TWILIO_SANDBOX_RUN_ID: '',
  TWILIO_SANDBOX_MAX_ATTEMPTS: '0',
  FEEDBACK_DESCRIPTION_MAX_LENGTH: '2000',
  FEEDBACK_SUBMISSION_DAILY_LIMIT: '5',
  FEEDBACK_PRIVACY_NOTICE_VERSION: '2026-11-28-v1',
  KNOWLEDGE_SANDBOX_PREVIEW_ENABLED: 'false'
};

Object.assign(process.env, TEST_ENV);

module.exports = TEST_ENV;
