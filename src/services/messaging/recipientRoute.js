'use strict';
const { createCipheriv, createDecipheriv, randomBytes } = require('node:crypto');

const ADDRESS = /^whatsapp:\+[1-9]\d{0,14}$/;
const TOKEN = /^v1\.([A-Za-z0-9_-]{16})\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{22})$/;

function requireKey(secret) {
  if (!Buffer.isBuffer(secret) || secret.length !== 32) throw new Error('INVALID_ROUTE_SECRET');
  return secret;
}

function associatedData(accountSid) {
  if (typeof accountSid !== 'string' || !/^AC[0-9a-fA-F]{32}$/.test(accountSid)) throw new Error('INVALID_ROUTE_ACCOUNT');
  return Buffer.from(`nuru-sandbox-route-v1|${accountSid}`, 'utf8');
}

function sealRecipient({ secret, accountSid, recipient }) {
  if (typeof recipient !== 'string' || !ADDRESS.test(recipient)) throw new Error('INVALID_ROUTE_RECIPIENT');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', requireKey(secret), iv);
  cipher.setAAD(associatedData(accountSid));
  const ciphertext = Buffer.concat([cipher.update(recipient, 'utf8'), cipher.final()]);
  return `v1.${iv.toString('base64url')}.${ciphertext.toString('base64url')}.${cipher.getAuthTag().toString('base64url')}`;
}

function openRecipient({ secret, accountSid, token }) {
  const match = typeof token === 'string' ? token.match(TOKEN) : null;
  if (!match) throw new Error('INVALID_ROUTE_TOKEN');
  try {
    const iv = Buffer.from(match[1], 'base64url');
    const ciphertext = Buffer.from(match[2], 'base64url');
    const tag = Buffer.from(match[3], 'base64url');
    if (iv.toString('base64url') !== match[1] || ciphertext.toString('base64url') !== match[2] ||
        tag.toString('base64url') !== match[3]) throw new Error();
    const decipher = createDecipheriv('aes-256-gcm', requireKey(secret), iv);
    decipher.setAAD(associatedData(accountSid));
    decipher.setAuthTag(tag);
    const recipient = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    if (!ADDRESS.test(recipient)) throw new Error();
    return recipient;
  } catch {
    throw new Error('INVALID_ROUTE_TOKEN');
  }
}

module.exports = { sealRecipient, openRecipient };
