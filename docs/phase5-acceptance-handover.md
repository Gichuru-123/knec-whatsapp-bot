# Phase 5 acceptance and Phase 6 handover

Prepared 10 December 2026. This record compares the development checkpoint with the owner's draft master roadmap and the later [Phase 5 scope and plan](phase5-scope-and-plan.md). It is not a formal sign-off. The original roadmap places actual knowledge integration in Phase 6; the later project plan brought approved-answer integration into Phase 5. Both decisions are documented rather than presenting them as the same scope.

## Roadmap acceptance assessment

| Requirement | Evidence and status |
| --- | --- |
| Hierarchical menu and configuration | Implemented in `src/services/conversation/config/menuTree.js` and navigation services; state-machine tests exercise deep paths. The current configuration is JavaScript, so the roadmap's content-only change without code changes is not yet established. |
| Separate sessions and expiry | PostgreSQL session persistence, private conversation identities and expiry are implemented; synthetic integration tests exercise isolation and reconstruction. Operational retention and cleanup still need release review. |
| Back, main menu, help and invalid input | Navigation and menu tests exercise the controls and fallback. Current WhatsApp provider behavior needs a complete phone walkthrough on the latest revision. |
| GA placeholder | A separate informational Coming Soon service is implemented and tested; it does not submit reports or generate tickets. |
| Unknown and unapproved information | The approved-answer policy fails closed; no article is recorded as institutionally approved. Authorized Sandbox reviewers can inspect controlled draft journeys. This is not public content approval. |
| Reliable delivery | Duplicate events and outbox transactions are covered by PostgreSQL and signed-webhook tests. Separate content and navigation messages are sequenced by provider acceptance; device display order is not guaranteed. |
| Scripted placeholder walkthrough and architecture sign-off | Automated navigation checks exist, but a complete acceptance walkthrough and named Phase 0 architecture sign-off have not been recorded. This is an open Phase 5 exit item. |

The 9 December 2026 local `npm run check` passed 249 automated tests with a dedicated disposable PostgreSQL database, along with lint, secret scan and KB checks. It applies to the code tested then, not to an untested later revision or a real WhatsApp delivery. The institutional heading subsequently changed locally; focused rendering tests passed. Reviewers should consult the exact commit and CI result for the final revision.

## Phone acceptance checklist

Record the revision, date, authorized tester and sanitized outcome. Use synthetic data; do not record candidate identifiers, phone numbers or secrets in the evidence.

1. Send `Hi`; verify the welcome, main menu and complete labels.
2. Navigate QMIS → Amendments → Biodata; open a topic and verify the content and separate controls.
3. Exercise Next, Previous and All Topics with fresh controls; verify BACK, MAIN MENU, HELP and invalid input.
4. Walk at least one path through each main category, including the GA and ICT placeholders; confirm no fictional ticket or submission is created.
5. With authorized participants, confirm separate sessions and that one user's navigation does not change another's state.
6. Submit synthetic complaint and feedback entries, verify their acknowledgements and references against the read-only database reporting tools, and test duplicate submission safety. Record any failure without copying private message content.
7. Verify unapproved guidance is restricted to authorized reviewers and an ordinary participant receives the appropriate safe response.

Mark each step passed, failed or not run. A test failure should be fixed and retested before sign-off; screenshots and provider status should not be treated as proof of institutional content approval.

## Phase 6 entry and remaining dependencies

The roadmap describes Phase 6 as connecting the Phase 2 knowledge base, Phase 4 WhatsApp channel and Phase 5 engine into a complete, sourced proof of concept. Some of this integration has already been developed under later owner directions. Phase 6 is not complete: the complete service walkthrough, article-level factual approval, current-source verification, conflict decisions and institutional acceptance remain outstanding. Source-checked content is not equivalent to approved public guidance.

Next, finish the phone checklist and obtain the architecture review. Then define the Phase 6 content scope, reviewer responsibilities, evidence/version process and a full service-by-service walkthrough. Preserve the existing menu mappings and fail-closed answer policy while unresolved sources and approvals are addressed. Production onboarding, deployment and launch require their own decisions.
