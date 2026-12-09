'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { prepareDatabase } = require('../helpers/postgres');
const { migrate } = require('../../scripts/migrate-db');

test('PostgreSQL migration is repeatable and refuses altered history', async () => {
  const fixture = await prepareDatabase();
  try {
    await fixture.pool.query('DROP SCHEMA conversation CASCADE');
    await fixture.pool.query('DROP SCHEMA feedback CASCADE');
    await fixture.pool.query('DELETE FROM public.knec_migrations WHERE version>=2');
    await Promise.all([migrate(fixture.pool), migrate(fixture.pool)]);
    const history = await fixture.pool.query('SELECT count(*)::integer AS count FROM public.knec_migrations');
    assert.equal(history.rows[0].count, 6);
    assert.equal((await fixture.pool.query("SELECT to_regclass('conversation.sessions') AS relation")).rows[0].relation, 'conversation.sessions');
    assert.equal((await fixture.pool.query("SELECT data_type FROM information_schema.columns WHERE table_schema='conversation' AND table_name='outbox' AND column_name='payload'")).rows[0].data_type, 'jsonb');
    assert.equal((await fixture.pool.query("SELECT data_type FROM information_schema.columns WHERE table_schema='conversation' AND table_name='outbox' AND column_name='route_token'")).rows[0].data_type, 'text');
    assert.equal((await fixture.pool.query("SELECT data_type FROM information_schema.columns WHERE table_schema='conversation' AND table_name='outbox' AND column_name='sequence_position'")).rows[0].data_type, 'smallint');
    assert.equal((await fixture.pool.query("SELECT data_type FROM information_schema.columns WHERE table_schema='conversation' AND table_name='outbox' AND column_name='sequence_count'")).rows[0].data_type, 'smallint');
    assert.equal((await fixture.pool.query("SELECT to_regclass('feedback.submissions') AS relation")).rows[0].relation, 'feedback.submissions');
    await fixture.pool.query("UPDATE public.knec_migrations SET checksum='altered'");
    await assert.rejects(migrate(fixture.pool), /DATABASE_MIGRATION_FAILED/);
  } finally { await fixture.close(); }
});
