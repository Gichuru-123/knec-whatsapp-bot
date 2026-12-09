# Phase 5 progress and operational checkpoint

Prepared: 9 December 2026. This is an engineering checkpoint, not an institutional acceptance or production release. The working product name is KNEC NURU, pending institutional authorization.

## Position in the roadmap

Phase 1 established project and engineering foundations; Phase 2 established the knowledge-base structure and continues as evidence-governance work; Phase 3 provided the backend foundation; Phase 4 established the WhatsApp integration and controlled Sandbox delivery. The active conversation and product-experience work is Phase 5. Knowledge integration has progressed alongside it; overlapping work should not be interpreted as formal completion of a later roadmap phase. The original roadmap is a draft retained outside this repository; its phase descriptions should be reconciled with the owner before declaring a formal gate passed.

Phase 5's completion definition is in [the scope and plan](phase5-scope-and-plan.md). Its durable menu foundation is already merged to `main`; subsequent work is on the feature branch. A merge, successful CI, institutional review, and production onboarding are separate milestones.

## What the current implementation does

NURU receives authenticated Twilio Sandbox messages, maintains a separate PostgreSQL conversation session per participant, and navigates a hierarchical menu. Stable identifiers connect menu choices to knowledge services. The navigation supports commands such as BACK, MAIN MENU and HELP. Interactive lists and quick replies use provider payload identifiers; shorter authored labels avoid cutting words in menu choices. Provider support and display behavior must still be confirmed on actual test devices.

Knowledge journeys provide structured service topics and source references. Guidance and its navigation controls are separate outgoing messages. The outbox records their sequence and waits for provider acceptance of the content message before submitting the controls. This guarantees submission order, not the order in which an external provider or device ultimately displays messages. A failed or uncertain earlier message blocks dependent controls; uncertain sends require review rather than automatic resending. Topic-bound controls reject stale selections.

The complaint and feedback flow collects an explicitly consented description, stores submissions with references and records status history. A NURU reference acknowledges its internal register; it does not establish that an official KNEC case was opened. See [feedback operations](feedback-intake-operations.md). ICT and General Administration remain informational future-service placeholders, without live ticket integrations.

## Knowledge and approval boundary

The current inventory contains 33 articles, 32 public knowledge-service mappings and 19 registered sources. One comparison article is internal. The governance report records 23 source-checked articles, 10 needing research and seven open conflicts. Source checking and owner permission to use material are not institutional publication approval. No article is institutionally approved in the recorded governance inventory. Authorized reviewers may inspect controlled draft journeys in the Sandbox; production answer selection remains fail-closed. The application does not access individual QMIS accounts or candidate records.

For details and current counts run `npm run kb:coverage` and `npm run kb:governance`. QMIS public entry labels have been inspected, but authenticated screens, status meanings, and service-specific current requirements need further confirmation. Fees, deadlines and processing periods must remain scoped to the applicable service, examination and evidence; unresolved conflicts must not be presented as settled.

## Operating and verifying

Local operation requires the dedicated PostgreSQL instance, current migrations, the configured development environment, the application and an HTTPS tunnel whose URL matches Twilio's configured incoming webhook. Migration 006 introduces ordered outbox messages; apply migrations with `npm run db:migrate` using the authorized migration connection before starting a runtime that requires this schema. Back up and review changes before applying migrations to any non-disposable database. Follow [the Sandbox operator guide](nuru-sandbox-operator-guide.md); keep credentials out of Git and chat.

Run `npm run check` with a dedicated disposable `TEST_DATABASE_URL` configured for database integration tests. The tests must never use the development or production database. The quality gate includes lint, secret scanning, KB validation, governance checks and automated tests. Test results establish the behavior exercised by those tests, not live-provider delivery or institutional accuracy.

## Remaining acceptance work

- Complete a controlled WhatsApp acceptance test of current menus, topic controls, participant isolation and content delivery after the latest code is loaded.
- Verify complaint and feedback submission, duplicate handling, acknowledgement and persistence against the deployed Sandbox revision using synthetic data.
- Resolve source conflicts, confirm current QMIS behavior and obtain named institutional review before public knowledge publication.
- Review operational security, backups, recovery, access controls, monitoring, retention and provider onboarding before production.
- Review the feature branch and its CI before any merge; maintain a separate decision for deployment and institutional launch.

Historical phase documents describe the state at their original dates. Where those statements differ, this checkpoint records the later engineering position; it does not erase prior decisions or claim that every original roadmap criterion has been accepted.
