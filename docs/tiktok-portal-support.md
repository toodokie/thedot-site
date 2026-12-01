# TikTok portal support

Implementation branch only. Migration 0107 must pass review and be applied before this code reaches production. No existing Kanset content, destination authority, invoice, notification switch or provider account is changed by this feature. Anastasia performs native Schedule/Publish. Maria linking and the commercial launch decision remain separate.

## One content identity and review

A new eligible short video can declare tiktok alongside instagram/facebook/youtube. Keep the canonical social-caption shared where it fits. Put a substantive difference in tiktok-adaptation, which is visible within the same caption/review group. Keep every on-screen CTA in the normal on-screen-copy package. Recorded dialogue/subtitles remain faithful source and internal QA. This feature creates no duplicate Maria decision or review request.

Use channel social and a generic asset key such as reel-video for one master genuinely shared across Instagram/Facebook/TikTok. It appears once under a combined destination label in grouped media. Explicit IG/FB suffixes keep their meaning and are not silently relabelled as shared. Use channel tiktok and tiktok-cover/tiktok-video for distinct approved variants. Portal preview and Drive-link ownership rules remain unchanged. The legacy page also renders TikTok assets rather than dropping an unknown channel.

Do not add TikTok to a version that has shipped. Historical backfill is outside the initial release. Source rights, actual native UI/cover/subtitle/CTA checks, Anastasia script and craft approvals and applicable client review still precede posting.

## Audited operation

portal-write schedule-confirm/publication-confirm/override-destination and portal-ship accept the tiktok destination. They retain existing version, tenant, unresolved-edit, evidence, authorization and idempotency checks. No command calls a TikTok publishing API. A schedule receipt never creates publication proof, and a live TikTok destination never completes a pending Instagram destination.

Live evidence accepts only HTTPS canonical tiktok.com or www.tiktok.com /@handle/video/numeric-id permalinks. Short links must first be resolved and independently verified, then recorded as the canonical post URL. Profiles, studio/sound pages, user-info URLs and deceptive hosts are refused as live proof. Schedule references accept native TikTok Studio/creator-center or business.tiktok.com management URLs. Existing other-platform validation is delegated to the unchanged private pre-TikTok implementation.

## Reporting and queue behaviour

TikTok appears in the existing Reports surfaces. Use schema version 1 and the six common keys, native exact calendar-month dates and null for unavailable figures. No additional report cadence or invented reach/interactions. Account-only fields still require native verification; this feature does not fabricate or collect analytics automatically. Existing generic calendar and generated posted-index readers consume destination rows without an extra mapping.

Migration 0106 already separates an authorized optional review from a provider booking. This feature preserves that mechanism without calling it, inventing a Maria approval or extending the existing destination-specific posting exception. A TikTok package needs its own applicable destination authority. Open edits, repeated-review restrictions and permanent publication locks remain enforced by the existing audited paths.

## Release and verification

- Review a frozen feature commit. Migration 0107 changes constraints and private allowlists, not tenant grants or existing data. Take the required private production backup before a separately authorized apply.
- Verify the remote migration ledger and dry run lists exactly the intended migrations. Apply schema before code; do not apply an unknown backlog.
- Run pnpm portal:quiet-check immediately before any production merge/deploy and wait if a client is active. Current AGENTS.md says merging main automatically deploys production; older manual-only Vercel instructions are historical. Do not self-merge.
- Rehearse the client cycle on Kanset Sandbox before enabling client TikTok work. Do not use real Kanset as a test tenant. Check media, one review, submitted edits, approval and independent schedule/publication evidence with an eligible new piece.
- No price/service or provider launch is implied by code release. Keep Maria account linking, native profile/Publisher checks and source/UI proof separately recorded.

## Local evidence

Fresh 0001 through 0107 replay and 0106-to-0107 upgrade replay on disposable PostgreSQL 15 passed. SQL assertions verify canonical URLs, independent schedule/publication records, publication retry idempotency, true zero versus null metrics and foreign-subject refusal. The prior 0106 optional-review assertions pass after this migration.

scripts/test-tiktok-jwt.mjs exercises real signed JWTs against a disposable PostgREST API, including owner approval, foreign-tenant read/decision/target refusal, invalid signatures and private report writer. It refuses non-loopback API URLs and loads no production environment. Its SQL fixture refuses database names outside tiktok_fresh/tiktok_upgrade. The broader existing test-rls.ts suite retains its unsupported-network canary under unconfigured-network.

Current Node 26 enables experimental Web Storage globals incompatible with the older Vitest environment. Run tests with NODE_OPTIONS=--no-experimental-webstorage; this fixes the unchanged editor-test failure without modifying application or test storage behaviour. Limit to two workers for host resources. Standard tsc still reports pre-existing marketing/test errors and missing transitive @next/env types; compare diagnostics for changed source rather than claiming a clean repository typecheck.

Cleanup: remove task test containers/networks and private temporary test keys after verification. Keep this single managed worktree until the branch is pushed and the separately approved deployment is verified; then archive it through the worktree manager. No dev server is required.
