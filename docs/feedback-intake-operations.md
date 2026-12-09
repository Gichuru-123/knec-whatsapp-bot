# NURU complaint and feedback register operations

Status: local development milestone. This register is not yet the official KNEC complaints-management system and creates no institutional response-time commitment.

## User boundary

NURU asks for explicit consent before collecting a complaint or feedback message. Users are warned not to provide candidate index numbers, national IDs, passwords, OTPs or private examination records. Attachments are not accepted. Cancelled and abandoned drafts remain outside `feedback.submissions`.

A generated `NURU-C-...` or `NURU-F-...` reference confirms only that PostgreSQL committed the entry to NURU's internal register. It does not establish an official KNEC case.

## Read-only reporting

The reporting commands use `FEEDBACK_REPORTING_DATABASE_URL` when supplied. The controlled local development setup may instead derive the same database endpoint from `DATABASE_URL` while replacing the username with the dedicated `knec_feedback_reporter` role; the local reporter has a separately verified read-only authorization boundary. The commands refuse the runtime, migration, test, superuser or other elevated roles. The reporter can select only the controlled `feedback.management_submissions` view; it cannot read pseudonymous participant identifiers, inbound event identifiers or conversation identifiers and cannot insert, update or delete records.

From Windows PowerShell 5.1 in the repository:

```powershell
npm run feedback:list
npm run feedback:list -- --type complaint
npm run feedback:list -- --service "QMIS & Online Services"
npm run feedback:list -- --category "Service delay"
npm run feedback:show -- NURU-C-20261128-ABC234
npm run feedback:stats
```

`feedback:list` shows up to 50 recent entries. `feedback:show` displays the exact submitted text for one validated reference. These commands are administrative and must not be exposed through WhatsApp or a public web route.

## Reliability and privacy

The submission, initial append-only status event, conversation event and acknowledgement outbox entry commit in one transaction. Duplicate provider webhooks reuse the stored response. A repeated Submit action recovers the latest participant reference rather than creating another entry. If the transaction fails, no submission, history record, acknowledgement or reference is committed.

The runtime role may insert and select the two feedback tables only for intake, idempotency and rate-limit enforcement. It has no update or delete permission. Status transitions and internal staff notes require a separately authorised future management workflow; they are not implemented here.

The register stores the existing keyed pseudonymous conversation identifier, never the raw WhatsApp telephone number. Database files, backups and reporting credentials must remain access-controlled. Before institutional use, KNEC must approve the privacy notice, lawful basis, authorised reviewer population, retention and deletion schedule, subject-access process, incident response, backup encryption, recovery objectives and official complaints-system integration.

## Controlled Sandbox acceptance

Use synthetic text only. Keep PostgreSQL, NURU and ngrok running, join the correct development Sandbox, and verify the configured HTTPS webhook. Test complaint and feedback separately from at least three joined participants. After Submit, compare the WhatsApp reference with `npm run feedback:show -- <reference>`. Restart Node.js and repeat the show command to prove persistence.

If the Sandbox is unavailable, automated PostgreSQL integration evidence does not replace the physical phone acceptance test; record phone acceptance as pending.
