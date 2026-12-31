# AI Defense Stack recording library

The existing `/watch/ai-defense-stack-showcase-day-n4qd` URL and `/AIDefenseStack` both open the completed recording library. Other event watch routes retain the FLAREA embed.

The public catalog contains 11 records and poster images only. `/api/replay?action=register` validates name/email, validates the request origin, and calls the service-only registration RPC. Successful persistence precedes the signed HTTP-only cookie. Existing registrations deduplicate by event and normalized email; no email or calendar message is sent to the registrant. New production registrations notify asaf@risktakers.show through Resend, including name, email, registration time and the replay link. Existing registrations are excluded. An atomic database claim and provider idempotency key prevent duplicate notifications; sent/failed state and provider ID are recorded. Notification failure is logged and never blocks viewing. Failed or interrupted notifications require operator review. Preview signups do not send alerts. The Admin registration view includes a separate Recording access source.

The private `ai-defense-recordings-20260924-v2` bucket stores HLS assets. Stream requests require an unexpired signed session and an existing registration. Each manifest signs the initialization object and every media segment for two hours. Anonymous bucket access is disabled. Session cookies last 30 days; deleting a registration revokes future manifest access. Already-issued segment URLs remain valid until their two-hour expiry.

Rate limiting is enforced transactionally in Postgres (10 registrations per minute, 100 per day per daily keyed IP hash). Attempt hashes are retained for no more than two days when the registration RPC runs. Existing and later privacy opt-outs propagate to recording registrations. Only service-role writes and existing admin RLS reads are allowed.

A preview-only upload route uses a separate `RECORDING_UPLOAD_KEY`; it can sign uploads only to the fixed recording bucket and catalog paths. The route always returns 404 in production. Revoke the preview upload secret after ingestion.

Validation includes session forgery/expiry, failure before persistence, invalid input, origin checks, private stream access, signed HLS rewriting, production upload rejection, and catalog completeness. Original MP4 exports remain unchanged locally.

Release uses the repository's Vercel Git integration. Merge only after storage inventory and preview API checks complete. Verify the production alias, deployed commit, name/email persistence, clip playback, and mobile layout after release. To roll back the page, restore the prior Vercel production deployment; the additive private storage and registration table can remain intact.

The September 24 revision restores all five original presenter intro videos in the episode and at the start of each vendor presentation. Vendor presentations include the full retained panel discussion, preserving captions, portrait substitutions and technical/filler edits. The five standalone Q&A files remain unchanged. Public clip IDs and links remain stable.

## December 31 playback regression and release guard

The November 24 physical-AI redesign was deployed from a different, older
repository history, which reintroduced the September 23 short-cut bucket and a
native-HLS-first player. Current Chromium advertised native HLS but failed on
this fMP4 stream (MediaError 4), despite a valid manifest and HTTP 206 segment.
The restored catalog is the September 24 **v2** private bucket, and Hls.js/MSE
must be preferred where supported. Use native HLS only as a fallback.

The currently promoted production hotfix is preserved as
codex/live-replay-hotfix-20261231 in this repository (commit
41248bf1947ed3ec4743a2c2982bdb7380e9e3b2). Its history is unrelated to this
main branch. Do not force merge, deploy the archived repository, or deploy this
older main as a replacement for today's physical-AI site until those unrelated
design differences are deliberately reconciled. This main already has the
complete v2 catalog and now records the same player ordering and regression
guard for future integration.

Production deployment dpl_9QeNzuW4DPUV4b1QFZNueru3CdER was verified with
all eleven recordings on desktop and mobile Chromium: each decoded full-HD
frames, advanced playback, and sought to the midpoint without media error.
Way also passed a WebKit mobile-size browser. Anonymous stream requests
continued to return 401. The previous deployment is
dpl_4fCVKSEjcLtxDczUu1k4ETonhFRa (known playback defect).

Before the next release, run npm test, build/lint, compare the entire
candidate to the deployed design, stage without alias promotion, and repeat
actual authenticated playback/seek across all eleven clips and anonymous denial.
Existing already-notified fictional QA registration may be reused; never
create marketing leads or copy signed playback URLs into logs or reports.
