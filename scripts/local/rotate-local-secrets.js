'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { Client } = require('pg');

const project = path.resolve(__dirname, '..', '..');
const parent = path.dirname(project);
const privateRoot = path.join(parent, '.knec-postgresql18');
const envPath = path.join(project, '.env');
const connectionsPath = path.join(privateRoot, 'connections.json');
const bootstrapPath = path.join(privateRoot, 'bootstrap-password.txt');

function secret() { return randomBytes(32).toString('hex'); }
function replaceEnv(source, name, value) {
  const line = `${name}=${value}`;
  const pattern = new RegExp(`^${name}=.*$`, 'm');
  return pattern.test(source) ? source.replace(pattern, line) : `${source.replace(/\s*$/, '')}\n${line}\n`;
}
function urlWithPassword(raw, password, username) {
  const parsed = new URL(raw);
  if (username) parsed.username = username;
  parsed.password = password;
  return parsed.toString();
}
function literal(value) { return `'${value.replaceAll("'", "''")}'`; }

(async () => {
  const envSource = fs.readFileSync(envPath, 'utf8');
  const values = Object.fromEntries(envSource.split(/\r?\n/).filter(line => /^[A-Za-z_][A-Za-z0-9_]*=/.test(line))
    .map(line => { const at = line.indexOf('='); return [line.slice(0, at), line.slice(at + 1)]; }));
  for (const name of ['DATABASE_URL', 'DATABASE_MIGRATION_URL', 'TEST_DATABASE_URL']) {
    if (!values[name]) throw new Error(`Missing ${name}`);
  }
  const runtimePassword = secret();
  const migrationPassword = secret();
  const testPassword = secret();
  const reporterPassword = secret();
  const bootstrapPassword = fs.readFileSync(bootstrapPath, 'utf8').trim();
  const base = new URL(values.DATABASE_MIGRATION_URL);
  base.username = 'knec_bootstrap';
  base.password = bootstrapPassword;
  base.pathname = '/postgres';
  const client = new Client({ connectionString: base.toString() });
  await client.connect();
  try {
    await client.query('BEGIN');
    await client.query(`ALTER ROLE knec_runtime PASSWORD ${literal(runtimePassword)}`);
    await client.query(`ALTER ROLE knec_migration PASSWORD ${literal(migrationPassword)}`);
    await client.query(`ALTER ROLE knec_test PASSWORD ${literal(testPassword)}`);
    await client.query(`ALTER ROLE knec_feedback_reporter PASSWORD ${literal(reporterPassword)}`);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
  const updated = {
    DATABASE_URL: urlWithPassword(values.DATABASE_URL, runtimePassword),
    DATABASE_MIGRATION_URL: urlWithPassword(values.DATABASE_MIGRATION_URL, migrationPassword),
    TEST_DATABASE_URL: urlWithPassword(values.TEST_DATABASE_URL, testPassword),
    FEEDBACK_REPORTING_DATABASE_URL: urlWithPassword(values.DATABASE_URL, reporterPassword, 'knec_feedback_reporter')
  };
  let nextEnv = envSource;
  for (const [name, value] of Object.entries(updated)) nextEnv = replaceEnv(nextEnv, name, value);
  nextEnv = replaceEnv(nextEnv, 'TWILIO_CONVERSATION_SECRET', secret());
  nextEnv = replaceEnv(nextEnv, 'TWILIO_CONVERSATION_KEY_VERSION', String(Number(values.TWILIO_CONVERSATION_KEY_VERSION || '1') + 1));
  const recipients = (values.TWILIO_TEST_RECIPIENTS || values.TWILIO_TEST_RECIPIENT || '').split(',').map(v => v.trim()).filter(Boolean);
  if (!recipients.length) throw new Error('No configured Sandbox reviewer');
  nextEnv = replaceEnv(nextEnv, 'KNOWLEDGE_SANDBOX_REVIEWERS', recipients[0]);
  fs.writeFileSync(envPath, nextEnv, { encoding: 'utf8', mode: 0o600 });
  const connections = JSON.parse(fs.readFileSync(connectionsPath, 'utf8'));
  for (const name of ['DATABASE_URL', 'DATABASE_MIGRATION_URL', 'TEST_DATABASE_URL']) connections[name] = updated[name];
  fs.writeFileSync(connectionsPath, JSON.stringify(connections, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 });
  console.log('Rotated four PostgreSQL role credentials and the conversation identity secret.');
  console.log('Configured one explicit draft-preview reviewer. No secret values were printed.');
})().catch(error => {
  const safeCode = typeof error?.code === 'string' && /^[A-Z0-9_]+$/.test(error.code) ? error.code : 'UNKNOWN';
  console.error(`Local secret rotation failed (${safeCode}); no secret values were printed.`);
  process.exitCode = 1;
});
