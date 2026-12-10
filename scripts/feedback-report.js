'use strict';

require('dotenv').config();
const { createPool } = require('../src/repository/deliveryStore');

function fail(message) {
  process.stderr.write(message + '\n');
  process.exitCode = 1;
}

function displayDate(value) {
  return new Intl.DateTimeFormat('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short' }).format(value);
}

async function verifyReporter(pool) {
  const { rows } = await pool.query(`SELECT current_user,
    (SELECT rolsuper OR rolcreatedb OR rolcreaterole FROM pg_roles WHERE rolname=current_user) AS elevated,
    has_table_privilege(current_user,'feedback.management_submissions','SELECT') AS can_report,
    has_table_privilege(current_user,'feedback.submissions','SELECT') AS can_read_private,
    has_table_privilege(current_user,'feedback.submissions','INSERT,UPDATE,DELETE') AS can_modify`);
  const access = rows[0];
  if (!access || access.current_user !== 'knec_feedback_reporter' || access.elevated || !access.can_report ||
      access.can_read_private || access.can_modify) throw new Error('INVALID_REPORTING_ROLE');
}

function parseListFilters(args) {
  const allowed = new Map([['--type','submission_type'],['--service','service_area'],['--category','category']]);
  const filters = [];
  for (let index = 0; index < args.length; index += 2) {
    const column = allowed.get(args[index]);
    const value = args[index + 1];
    if (!column || typeof value !== 'string' || !value.trim() || value.length > 80) throw new Error('INVALID_REPORT_FILTER');
    if (column === 'submission_type' && !['complaint','feedback'].includes(value)) throw new Error('INVALID_REPORT_FILTER');
    filters.push([column, value]);
  }
  return filters;
}

async function run(command, reference, extraArgs = []) {
  let reportingUrl = process.env.FEEDBACK_REPORTING_DATABASE_URL;
  if (!reportingUrl && process.env.DATABASE_URL) {
    const derived = new URL(process.env.DATABASE_URL);
    derived.username = 'knec_feedback_reporter';
    reportingUrl = derived.toString();
  }
  if (!reportingUrl) throw new Error('MISSING_REPORTING_CONNECTION');
  const pool = createPool(reportingUrl);
  try {
    await verifyReporter(pool);
    if (command === 'list') {
      const filters = parseListFilters([reference, ...extraArgs].filter(value => value !== undefined));
      const where = filters.length ? `WHERE ${filters.map(([column], index) => `${column}=$${index + 1}`).join(' AND ')}` : '';
      const { rows } = await pool.query(`SELECT reference_code,submission_type,service_area,category,status,created_at
        FROM feedback.management_submissions ${where} ORDER BY created_at DESC LIMIT 50`, filters.map(([, value]) => value));
      if (!rows.length) return process.stdout.write('No complaint or feedback submissions found.\n');
      for (const row of rows) process.stdout.write(`${row.reference_code} | ${row.submission_type} | ${row.service_area} | ${row.category} | ${row.status} | ${displayDate(row.created_at)}\n`);
      return;
    }
    if (command === 'show') {
      if (typeof reference !== 'string' || !/^NURU-[CF]-\d{8}-[A-Z2-9]{6}$/.test(reference)) throw new Error('INVALID_REFERENCE');
      const { rows } = await pool.query(`SELECT reference_code,submission_type,service_area,category,description,status,
        consent_at,privacy_notice_version,created_at,updated_at FROM feedback.management_submissions WHERE reference_code=$1`, [reference]);
      if (!rows.length) return fail('Submission reference not found.');
      const row = rows[0];
      process.stdout.write(`Reference: ${row.reference_code}\nType: ${row.submission_type}\nService: ${row.service_area}\nCategory: ${row.category}\nStatus: ${row.status}\nSubmitted: ${displayDate(row.created_at)}\nPrivacy notice: ${row.privacy_notice_version}\n\nMessage:\n${row.description}\n`);
      return;
    }
    if (command === 'stats') {
      const { rows } = await pool.query(`SELECT submission_type,status,count(*)::integer AS count
        FROM feedback.management_submissions GROUP BY submission_type,status ORDER BY submission_type,status`);
      const totals = await pool.query(`SELECT count(*) FILTER (WHERE submission_type='complaint')::integer AS complaints,
        count(*) FILTER (WHERE submission_type='feedback')::integer AS feedback,
        count(*)::integer AS total FROM feedback.management_submissions`);
      process.stdout.write(`Complaints: ${totals.rows[0].complaints}\nFeedback: ${totals.rows[0].feedback}\nTotal: ${totals.rows[0].total}\n`);
      for (const row of rows) process.stdout.write(`${row.submission_type} / ${row.status}: ${row.count}\n`);
      return;
    }
    throw new Error('INVALID_REPORT_COMMAND');
  } finally { await pool.end(); }
}

if (require.main === module) {
  run(process.argv[2], process.argv[3], process.argv.slice(4)).catch(() => fail('Feedback reporting command failed. Check the read-only reporting connection and command arguments.'));
}

module.exports = { run, verifyReporter, parseListFilters };
