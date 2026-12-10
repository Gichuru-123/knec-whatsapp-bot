'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { sealRecipient, openRecipient } = require('../../src/services/messaging/recipientRoute');

test('Sandbox recipient route is authenticated, private and restart-decryptable', () => {
  const secret = Buffer.alloc(32, 9);
  const accountSid = 'AC' + '9'.repeat(32);
  const recipient = 'whatsapp:+254700000001';
  const token = sealRecipient({ secret, accountSid, recipient });
  assert.doesNotMatch(token, /254700000001/);
  assert.equal(openRecipient({ secret, accountSid, token }), recipient);
  assert.throws(() => openRecipient({ secret, accountSid: 'AC' + '8'.repeat(32), token }), /INVALID_ROUTE_TOKEN/);
  const parts = token.split('.');
  parts[3] = (parts[3][0] === 'A' ? 'B' : 'A') + parts[3].slice(1);
  assert.throws(() => openRecipient({ secret, accountSid, token: parts.join('.') }), /INVALID_ROUTE_TOKEN/);
});
