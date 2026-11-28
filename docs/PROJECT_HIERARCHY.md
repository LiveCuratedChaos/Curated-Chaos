# Private project hierarchy — single master

Owner decision, November17: each smaller project has at most one active master project. Tasks can still belong to several projects. Moving a smaller project requires an explicit reviewed unlink, followed by a separately reviewed link. No automatic choice of a master, task copies or manual-status changes.

## Implementation and boundaries

`src/project-hierarchy.mjs` validates complete private graphs, cycles and single-parent identity, preserving retired relationship history. Progress traverses descendants and deduplicates task identities. The root project's repeating-chore option governs its roll-up; task content/status and each project's manual status remain unchanged.

The reviewed server service, explicit API adapter and Project structure panel use owner/session/context-bound opaque selections and five-minute expiry. Writes require exact-origin CSRF, one-use approval, successful current-version preflight and a server-verified acknowledgement/reread. Unknown writes are never retried. A verified hierarchy save advances selected endpoint revisions so the same open panel can fetch its new state without weakening stale-selection checks.

This is a private-project workflow. Household projects and other cross-area placement remain separate release requirements. The owner launcher is unchanged; the hierarchy gate defaults off and is enabled only in fictional browser fixtures during this acceptance.

## Database preparation

Read-only connected metadata identified `curated-chaos-dev-isolated` as the isolated target. Its historical several-parent hierarchy migration is20261116131454. Do not replay the historical base draft on that database. No production project was queried or modified for this work.

`supabase/drafts/private_project_single_master.sql` is an additive tightening of that base schema. It checks all retained active relationships under an exclusive NOWAIT table lock, with three-second lock/twenty-second statement bounds, and refuses existing conflicting masters without changing records. A partial unique index enforces one active parent per owner/child, while the trigger preserves the owner advisory lock and READ COMMITTED rule. Canonical historical parent-child pairs remain retained.

The readiness RPC checks the exact valid unique index shape and predicate, plus enabled single-parent, cycle, endpoint-version and target-protection trigger identities. It is security-invoker with empty search path and authenticated-only execution, and requires an active development session. The API checks literal readiness before every snapshot/write, refusing an older or drifted schema. There are no new tables, provider grants, authentication settings or financial actions.

Before installation, compare the actual existing base schema, verify no conflicts and no active owner transactions, review the exact additive source, run embedded tests and rollback-only synthetic QA, then apply only to the named isolated target. Recheck installed guards/grants and independent cleanup. Actual deployment and owner-app restart remain approval-bound.

## Recovery and rollback

Project removal is refused while any incoming/outgoing hierarchy edge or task membership is active. Explicit unlink preserves projects/tasks and retires only the chosen relationship. Restoring project content does not reactivate retired relationships. Archives validate the single-master graph; an archived or combined restore candidate introducing a second active master is blocked rather than silently rewritten. Original archive bytes remain preserved for reviewed reconciliation.

The additive inverse draft refuses every retained hierarchy relationship, including retired history, before removing any protections. It requires an administrative role, READ COMMITTED isolation and bounded NOWAIT exclusive locking. A stale repeatable-read snapshot must never authorize rollback. The historical base inverse is separate and must not run before safely handling the additive objects. Neither inverse runs automatically.

If retained relationships exist, keep schema protections, disable the feature gate in the application and prepare reviewed recovery rather than dropping guards or deleting history. Preserve earlier uncommitted Calendar/recovery edits when reverting source; never restore whole shared files indiscriminately.

## Acceptance evidence and remaining gates

The previous frozen local run passed1,925 tests plus privacy/content, whitespace and launcher checks. Interactive fictional browser acceptance verified reviewed linking, second-master refusal, explicit unlink/reparent, same-token refreshed structure, task deduplication, cycle refusal,390px no-overflow layout and sign-out clearing. Temporary fictional browser sessions/tabs/server were closed. Standalone Chromium remains sandbox-denied; configured browser tests are prepared but are not claimed passed by discovery/manual checks.

Review then identified rollback isolation and readiness schema-drift hardening; those fixes are now being tested. A rollback-only synthetic QA generator and actual isolated database acceptance are still pending. No hosted migration or owner launcher change has occurred at this checkpoint. Final evidence must supersede this paragraph before promoting the release checklist row.

## Completed isolated development installation — November17

After all1,930 frozen local tests and privacy/content/whitespace/launcher checks passed, applied only the reviewed additive source to `curated-chaos-dev-isolated` (`fngauurauwvbawlfzbbe`). Hosted migration:20261117192954 `private_project_single_master`. Reviewed source SHA256:ec51beba6081e96a76f702ccd9425c1bf5659760027111c447322c078ef875a0. The historical base migration was not replayed. Source remains in drafts as the reviewed deployment input; the ledger entry and this checkpoint identify its actual isolated installation.

Before applying: existing base function body digests matched local reviewed source; RLS enabled; zero conflicting masters and no other active transactions. Installation used NOWAIT exclusive locking with3s/20s bounds. No relationship or personal record was rewritten.

`projectSingleMasterPolicyCheck()` passed first in embedded PostgreSQL, then on that isolated target. It used exactly10 fresh fictional records and2 temporary session rows under the two established development identities, no passwords or usable login tokens. It asserted API/direct single-parent refusal, cycle/self/stale/foreign/missing-session boundaries, explicit unlink/reparent/canonical history, parent/child removal protection, shared-task deduplication and unchanged task/direct membership/manual-status snapshots. A deliberate nested success rollback plus outerROLLBACK and separate cleanup query confirmed remaining_qa_records=0 and remaining_qa_sessions=0. Existing private record bodies and provider data were not read.

Post-install metadata: unique active-parent index valid, all hierarchy guards enabled, record RLS still on. New function digests matched reviewed source (readiness ffc8481fbe0859073b0759e38a4f1c1c; trigger a786a59b41b730203e4e4001760b7872). Both are invoker with empty search path; readiness grants only authenticated client execution, internal trigger is not client-callable. Security advisor reports only its pre-existing leaked-password-protection warning; no Auth settings changed.

This completes the bounded isolated schema/rollback-only acceptance, not final release. Actual JWT/device/browser use, genuine simultaneous multi-connection contention and standalone automated browser execution remain separate gates. The owner launcher and app runtime were not activated/restarted; no production, provider refresh, credentials/backup read, GitHub run/publication, purchase or deployment occurred. The inverse rollback was not run on hosted data.

## Canonical task browsing integration — November17

The task panel now offers explicit inclusive subproject browsing using a complete validated sparse graph. Direct-only remains the default. Shared tasks count once; inherited-source counts are visible, while membership reviews only alter the selected root. Selected task details reuse the existing protected read service on demand without task copies. Full local acceptance is1,973/1,973 plus privacy/content/whitespace/launcher. Fictional browser verified inheritance, exact detail read, root link/unlink preserving child links, search-independent progress,390px layout and sign-out clearing. See PROJECT_TASK_LINKING.md for boundaries and remaining device/automated-browser gates. No further database migration or owner launcher activation.

### R15 Step 2 browser acceptance

On integration revision `8139c8345ad40deaa8f6c4613ad2f736109c2650`,
all 108 hierarchy tests passed. The recovery suite restored and reopened
the fictional hierarchy with its original academic and manual task
memberships. Prior R14–R15 Chromium passes remain evidence for the
earlier checkpoints. The current browser rerun selected 12 cases and
stopped at Chromium launch with macOS Mach permission error 1100.
Sam subsequently reported 12 of 12 passing from the requested Mac
Terminal rerun across desktop and mobile Chromium. The report did not
include a tested SHA. Checkpoint `d377d3d` changed only this document
relative to the integration revision above. R15 Step 2 local acceptance
is complete.

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && npm run test:browser -- --grep 'single-master hierarchy|hierarchy rollups|larger project browses shared subproject tasks|typed project tasks open|canonical manual task membership|linked tasks block project removal'
```

### R15 Step 3 subproject browsing and progress

Local acceptance is complete. On `55ca4b9`, all 208 focused hierarchy,
project task and progress tests passed. The 12-case desktop and mobile
Chromium run reported for Step 2 included the Step 3 workflows:
switching between direct and inherited tasks, opening original task
details, counting shared tasks once, keeping progress independent of
search, and preserving inherited membership when unlinking a direct
membership. Only documentation changed since the browser handoff
`d377d3d`. Overall R15 release acceptance remains open.

### R15 Step 4 recovery and database protections

Complete. All 39 focused archive, restore, storage and rollback tests
passed on `91e62ec4902dbc11a79d67baa6b7c16238f78174`. The fictional
restore reopened original relationships, preserved retired history and
refused a second active master atomically. Rollback preserved existing
records and refused active or retired relationships, restricted roles
and stale snapshots. The earlier isolated single-master install and
rollback-only fixture rehearsal at migration `20261117192954` remain
the hosted evidence for this step. No hosted changes were made during
this verification. Overall R15 release acceptance remains open.

### R15 Step 5 release acceptance

The existing fictional desktop and mobile Chromium results cover the
signed-in hierarchy workflow on the integration candidate. Step 4 also
covers isolated database session-context and ownership checks. Real
signed-in acceptance and physical-device workflow evidence tied to the
confirmed release revision remain open. The R14 candidate approval does
not identify a final R15 release revision.

Added a fictional PostgreSQL rehearsal for two independent sessions
competing to attach the same smaller project to different masters. It
checks rollback, retry, a stale request, a fresh second-master refusal
and preservation of original project payloads. Syntax passed. The
sandbox denied shared memory during PostgreSQL initialization before
the rehearsal could start. Run on the Mac:

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && CC_R15_PG_BIN=/Applications/Postgres.app/Contents/Versions/19/bin node tools/test-r15-hierarchy-concurrency.mjs
```

Sam supplied Mac Terminal output confirming the PostgreSQL 19
two-connection rehearsal passed for contention, rollback, retry, stale
refusal and single-master protection. The matching checkout was at
`e415ae8db0563eebb68dd66346b9a1d598b05d5c` when checked after the report.
This closes the native contention check. Final revision confirmation
and signed-in physical-device acceptance remain open.

#### R15 release candidate and device acceptance

Proposed application revision: `f5818ef61392c47953269bb01f736fe3e9ce3746`.
GitHub's release-readiness branch still resolves to
`ee868748301dccd0ec3baed3c982d05be887b3e7`. The integration checkpoint
`ec316b4` differs from the proposed revision only in documentation and
the native rehearsal tool, so the hierarchy test evidence applies to
the same application, database and browser test inputs.

After the proposed revision is confirmed, use an approved isolated HTTPS
preview running that revision and a disposable signed-in account. On
physical iPhone Safari, use only fictional records to verify:

1. Under Tasks → View projects → Project structure, link a smaller
   project after review. Reload and reopen the master to confirm the link.
2. Attempt to link the same smaller project under a second master.
   Verify refusal, then explicitly unlink and approve linking to the
   second master.
3. Open Project tasks under the second master. Include subproject tasks,
   open an original task and verify a shared task counts once in progress.
4. Record the application SHA, device and browser, observed results,
   and fictional fixture cleanup.

No physical-device acceptance is recorded yet.

Sam approved `f5818ef61392c47953269bb01f736fe3e9ce3746` as the R15
acceptance candidate. The native and browser evidence carries forward
because the intervening changes are documentation and the native test
runner. No reachable isolated R15 HTTPS preview was identified. The
existing browser fixture is loopback-only and uses simulated sign-in.
Physical acceptance still needs an isolated HTTPS origin backed by a
disposable account on the approved test target.

Sam approved `curated-chaos-dev-isolated` (`fngauurauwvbawlfzbbe`) for
R15 fictional device testing. The read-only catalog check found the
valid single-master unique index and all four enabled hierarchy guards.
The readiness RPC requires an active signed-in session, so a management
SQL result does not establish signed-in readiness. No schema or records
changed. The Mac Tailscale CLI could not load preferences in this
session. The iPhone-reachable HTTPS origin is still needed.

The R15 launcher binds direct TLS on port 443 of the Mac's Tailscale
IPv4 address and uses the existing strict HTTPS workspace transport.
It targets only the approved isolated project and allows sign-in only
with the first disposable account from the isolated config. The
existing Serve rule on 8443 remains separate. All 28 HTTPS workspace
tests passed, including reviewed hierarchy structure and rejection of
forwarded requests. Live listener and physical-device results are
pending Mac Terminal startup with the tailnet certificate.

#### Physical iPhone Safari progress

On the isolated tailnet preview, Sam confirmed the account contained
fictional data only. Physical iPhone Safari through Mirroring opened
the saved Projects panel after sign-in. Two new fictional projects
(`Fictional R15 Mirror Master A` and `Fictional R15 Mirror Child`) saved
through explicit review. The reviewed child link saved, the structure
showed one subproject after a fresh fetch, and an attempted reverse link
was refused as a cycle. No pre-existing task or project was changed.
The two fixtures and their link remain for the next test. Second-master
refusal, unlink/reparent, original-task opening, progress deduplication
and fixture cleanup are pending on the physical device.

Physical iPhone Safari follow-up on preview transport checkpoint
`476513d89b478092d94f01ab3cee98d2663996bf`: After Safari reload, Master A
still showed Child as linked. Master B refused the second master before
approval. Reviewed unlink from A and link to B both saved. Created
`Fictional R15 Mirror Shared Task` and linked it directly to B. The
save was acknowledged, but the automatic task-list refresh and retry
from the same Project tasks panel reported a changed project, task or
review. Refreshing Projects and reopening B confirmed the link persisted.
Opening the original task showed its read-only details and direct
progress showed 0 of 1 complete. No pre-existing records were changed.

The stale task-panel refresh remains a defect to investigate. The
second task link under Child, inclusive progress deduplication and
fixture cleanup still need physical-device verification.

The device run exposed a lifetime mismatch. A Project tasks panel and
its review could remain valid after the parent project selection had
expired, so an acknowledged save could be followed by a rejected
list refresh. Task views and link reviews now inherit the project
selection deadline. The panel directs users to refresh Projects when
the selection expires or the acknowledged save cannot be rechecked.
All 51 focused tests passed, including the new deadline and valid
post-save refetch regression. The signed-in iPhone retest awaits a
restart of the tailnet listener on the fixed checkout.

On physical iPhone Safari with `fb6377d`, adding the existing shared
task to Child saved and refreshed in place. With both links active,
Master B's inclusive view showed one row, one linked subproject and
0 of 1 counted tasks complete. The original-task detail request then
exposed a related lease mismatch: its read token could outlive the
task view. The detail token now shares the project selection deadline.
All 51 focused checks passed, including the returned detail deadline.
The launcher now exposes reviewed recoverable removal for fixture
cleanup. Device retest of original opening and cleanup are pending.

Physical iPhone Safari through Mirroring verified the original-task
retest after the restart on `8f15e65`. Master B's inclusive task view
showed one matching task with one linked subproject. Opening the row
displayed the original fictional task in read-only view, with progress
still at 0 of 1 counted tasks complete. An unrelated task editor was
opened during navigation and exited without saving. The fictional
test fixtures remain pending recoverable cleanup.

#### R15 fixture cleanup and release revision

Using the signed-in iPhone preview, the shared task and three fictional
projects were moved to Recently Deleted. The remaining Child-to-Master B
relationship was retired through reviewed unlink. A read-only check on
`curated-chaos-dev-isolated` confirmed all four exact fictional titles are
recoverably removed and each has zero active task or hierarchy links.
No permanent deletion was used.

All 51 focused checks passed again with runtime, tooling and test inputs
identical to `8f15e65`. This is the proposed replacement for the previously
approved `f5818ef`, which predates both lease fixes. The release branch
has not been updated. Sam confirmed `8f15e65aa8604ee44937363980c81a78fbe2d86b`
as the final R15 release revision. R15 Step 5 acceptance is complete.
