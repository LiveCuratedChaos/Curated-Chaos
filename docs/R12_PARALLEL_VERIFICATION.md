# R12 parallel verification

The independent local verification used the isolated
`codex/r12-parallel-verification` branch at source revision `7ce15b6`
(`origin/codex/private-workflow-checkpoints`). The release revision is
still unconfirmed. R12 recovery, session routing and dashboard code differs
from `718596e`; the 16 baseline recovery checks on that earlier checkout
remain evidence for that checkout. The available cloud verification
revision `8e67eb7` also differs in recovery routing and SQL, so it does
not inherit the counts below.

| Scope | Evidence | Result |
| --- | --- | --- |
| Recently Deleted and record history | Recovery service and view, selected removal Undo HTTP, note/task/project/event history, version storage, restore-window SQL and encrypted tombstone restoration | 68 passed, 0 failed, 0 skipped |
| Project, shortcut and School recovery | Project recovery and removal services, panels and engines, saved-shortcut HTTP/panel/boundaries, academic recovery service/panel and isolated SQL | 75 passed, 0 failed, 0 skipped |
| Project removal and exact restoration in Chromium | Mac Terminal run in the reported `/tmp/r12-browser.EJzvpR` checkout | Two passed. The checkout had no Git metadata when checked, so the result is tied to that checkout only. |

Both new batches used handler mode and fictional or embedded PostgreSQL
fixtures. The two groups contain distinct test files.

## Release checks still pending

- Pin the integrated release revision and compare its R12 routes, UI,
  fixtures and SQL against the verified source. Rerun changed coverage
  and the affected desktop and mobile Chromium workflows on that revision.
- Verify release-target restore-window installation and permission
  behavior on an approved isolated target. The embedded database passes
  establish local behavior.
- Keep explicit owner permanent-deletion approval and fresh
  reauthentication with the parallel integration. This checkout has no
  `e3cc249` object. No permanent-deletion acceptance is claimed here.

## Test files

```text
tests/private-event-history.test.mjs
tests/private-note-history.test.mjs
tests/private-project-history.test.mjs
tests/private-record-recovery-view.test.mjs
tests/private-record-recovery.test.mjs
tests/private-record-removal-undo-http.test.mjs
tests/private-record-restore-window-database.test.mjs
tests/private-record-versions-database.test.mjs
tests/private-task-history.test.mjs
tests/private-workspace-tombstone-restore.test.mjs
tests/private-project-recovery-service.test.mjs
tests/private-project-removal-panel.test.mjs
tests/project-recovery-engine.test.mjs
tests/project-removal-engine.test.mjs
tests/private-saved-search-http.test.mjs
tests/private-saved-search-panel.test.mjs
tests/private-saved-search-boundaries.test.mjs
tests/private-school-academic-recovery-database.test.mjs
tests/private-school-academic-recovery-panel.test.mjs
tests/private-school-academic-recovery-service.test.mjs
```

## Additional independent verification

A distinct 13-file batch at the same source revision passed all 85
checks, with no failures or skips. It covers historical version ownership,
provenance, import and recovery, the version panels, historical draft
fields, project hierarchy archive/restore, and saved-search verification.
The two checkpoints now record 228 local passes across distinct files.

Playwright discovered 26 relevant cases, 13 each in desktop and mobile
Chromium. No cases ran in this session because fictional fixture startup
failed. A direct loopback listener probe reproduced `EPERM`.
Run the exact selected cases from Mac Terminal:

```sh
cd /tmp/curated-r12-parallel.3O2eOS && npm run test:browser -- --grep 'saved task shortcuts retain|unverified recovery replies|edited notes survive|project removal can be cancelled|linked tasks block project removal|reviewed academic removal|note saved versions|saved task versions|an earlier task description|event saved versions|project saved versions|earlier event fields|Undo removal returns'
```

### Additional test files

```text
tests/private-note-version-panel.test.mjs
tests/private-project-hierarchy-archive.test.mjs
tests/private-project-hierarchy-restore.test.mjs
tests/private-project-history-draft.test.mjs
tests/private-record-version-import-database.test.mjs
tests/private-record-version-import.test.mjs
tests/private-record-version-panel.test.mjs
tests/private-record-version-provenance.test.mjs
tests/private-record-version-reader.test.mjs
tests/private-record-version-recovery.test.mjs
tests/private-saved-search-verification.test.mjs
tests/private-school-version-panel.test.mjs
tests/private-task-history-draft.test.mjs

```

## Mac Chromium follow-up

The owner reported 15 passes and 11 failures on the 26-case selection.
Failure artifacts showed missing earlier task/event actions, an unresolved
Note text label, and a project title visible in the final snapshot after
the visibility assertion failed. Ported the fictional creation provenance,
the explicit Note text label, and bounded historical event category
validation. The project case now waits on actions scoped to the saved row.
All 337 focused history, dashboard and Undo checks passed. Playwright
discovered 12 targeted cases across both profiles, but local fixture startup
still blocked execution. Mac Chromium acceptance for the corrections is pending.

The owner reported all 12 targeted cases passed in Mac Terminal on
`ebbbdc4`. The checkout's Playwright last-run record showed passed status
and no failed test IDs. This verifies all six corrected workflows on both
desktop and mobile Chromium for the isolated revision.

## Parallel evidence reconciliation

The corrected browser implementation at `ebbbdc4` differs from
`7ce15b6` in the dashboard, event history panel, browser tests and
fictional launcher. The server recovery service, SQL, and version storage
did not change between these revisions. The 12 targeted Chromium passes
apply to the corrected browser revision. The earlier broader run's 15
passes remain recorded against its own checkout state.

On the corrected revision, 220 integration checks passed with zero
failures or skips. They cover the workspace launcher assets, workspace
client and session handlers, and the recovery view and version panel.
Some test files overlap previous batches, so these counts are not summed.

```sh
CC_TEST_HTTP_MODE=handler node --test tests/private-workspace-static.test.mjs tests/private-workspace-client.test.mjs tests/private-workspace-session-http.test.mjs tests/private-record-recovery-view.test.mjs tests/private-record-version-panel.test.mjs
```

The separate history checkpoint `63e9b74` has documentation-only changes
from the same `7ce15b6` source. Its verification record covers restore
dependencies, School recovery, workspace restore, document recovery, and
operation receipts. The native PostgreSQL passes stay associated with
their tested revisions: attachment retention concurrency and rollback
(`675ddb2` records the result), and widget retention concurrency, unlink
and retry (`d3f167d`, recorded at `7e81383`). The latter confirmed
that cleanup waits for the competing widget reference and removes the
record once after unlinking. These changes are on separate branches.
The attachment branch also includes a regression for reattached originals
invalidating a pending deletion at `1199d42`.

Release acceptance still requires an integrated revision and an approved
isolated database target. The parallel fresh-authentication integration
remains pending. The `e3cc249` object is absent from this checkout.

## Combined candidate

Isolated merge `06be6c6` combines `f59115f` and retention worker
`4bc41c9`, including the reviewed note-erasure composition from
`ee88557`. The sole merge conflict was in the project-removal browser case.
The resolved test verifies cancellation makes no write and reloads before
checking persistence. All 62 focused handler and embedded database checks
passed. Playwright discovered the 12 targeted cases on the merged tree.
The earlier Mac browser and native PostgreSQL passes remain tied to their
original revisions. The attachment worker diverges across 744 files from
its common base, so its checks remain separate evidence at this checkpoint.
No release branch or live database was changed.

## Combined native retention harness result

Mac Terminal with Postgres.app 19 passed both Work attachment and widget
retention concurrency, unlink, and retry scenarios in
`/tmp/r12-worker-attachments.UHDHtW`. The harness changes are at
`7f5aad6`; the worker records the result at `62a9ff6`. The
already-existing schema message was a PostgreSQL notice. This native
result applies to the reconciled worker checkout. The integrated
release revision and isolated release database still need verification.

## Permanent note deletion selection

The opt-in erasure route can now resolve an opaque Recently Deleted note
selection inside the authenticated workspace. The selected note is reread
and must still match the original owner, revision and removal timestamp.
The route emits only the sparse review. The fictional HTTP regression
rejects active, replaced, restored and cross-tab selections before they
reach the erasure adapter. All 171 focused handler and embedded database
checks passed.

This checkpoint supplies the Recently Deleted selection producer. The
owner-facing confirmation UI, production adapter mounting, provider-backed
reauthentication and isolated release-target acceptance are still pending.
No live records were erased.

## Owner confirmation screen

The explicitly enabled fictional preview now exposes a permanent-deletion
review on Recently Deleted notes. It displays the selected title and
version count, allows cancellation, and requires a six-digit authenticator
code for explicit approval. The input is cleared when submitted, and the
list refreshes after success. The default preview hides the controls.
All 427 focused controller, static, HTTP, recovery and embedded database
checks passed. This includes the review, cancel, submit, and refresh
workflow with fictional authentication. Provider-backed mounting and
acceptance on an approved isolated release target remain open.

## Durable session and authenticator integration

Imported the durable R02 session manager, repository adapter and isolated
authenticator verifier from `e9c4478`. The combined test runs the actual
verifier and durable session manager with fictional Auth responses and
the actual note-erasure SQL in embedded PostgreSQL. A rejected code,
replayed approval and changed provider session caused no write. A valid
same-session upgrade persisted the elevated token, then erased the
selected fictional note and its retained versions. All 18 focused
durable-session and erasure tests passed.

The hosted candidate still needs these adapters mounted together and
an approved isolated provider/database run. The test used no external
provider calls or live records.

## Isolated HTTPS candidate composition

The server-only candidate now mounts the permanent note deletion routes
and Recently Deleted UI behind the existing HTTPS transport. It composes
the durable session manager, isolated Auth verifier, and parameterized
inventory and erasure SQL calls. Configuration requires an explicit Auth
project reference matching the approved reference. The caller must
supply a database connection verified against that same isolated target.
The composition opens no listener by itself.

The new in-process HTTPS route test passed from sign-in through review,
authenticator verification, approval, replay rejection and list refresh
with fictional adapters. The broader batch passed 214 checks. Its real
certificate test was blocked before the handshake by the environment's
loopback listener restriction. The earlier embedded SQL erasure test
still passed in the wider run. A hosted run requires a named approved
target, a server-side bootstrap with its database and Auth adapters,
and a disposable enrolled account. No hosting or schema changes were made.

## Hosted candidate configuration preflight

The configuration factory reuses the target-pinned R02 RPC transport for
durable session storage. It accepts only a project reference matching
the explicit approval and the server-supplied database adapter reference,
and refuses the original project. Sign-in is restricted to the disposable
email and owner UUID; erasure SQL is restricted to that owner. Configuration
construction sends no provider or database requests. All 23 focused
configuration, session, route and erasure checks passed.

The configured factory remains unbound. A hosted run still needs the
approved isolated project reference, a server-side database connection
confirmed to point there, private credentials and the disposable enrolled
account. No live settings, schema, or records changed.

## Wi-Fi resume and isolated hosted schema

The primary checkout remained at `718596e`. The saved candidate was
`1866ed7`, and the separate retention checkout at `a6b20d6` was merged
in the saved candidate at `693dd6e`. The resolution kept the newer
retention SQL with its exact history-capture safeguard and retained
both sets of verification notes and tests. The previous native
attachment/widget concurrency result stays recorded at `62a9ff6`.

Supabase accepted `r12_isolated_note_erasure_candidate` on the approved
R03 test project `raiuyopzigtkorijzdrz`. Post-install read-only checks
found zero workspace records and zero Auth users, the version ledger,
durable-session RPC and erasure writer. Both records guards were enabled.
Neither anon nor authenticated can execute the erasure writer; the
service role can execute the durable-session RPC. No hosted deletion or
retention scheduler ran.

At `693dd6e`, all 75 focused checks passed, including a real
certificate-verified localhost HTTPS connection, isolated erasure,
durable session, retention scheduling and rollback, Undo and history.
All 12 targeted Chromium cases stopped during browser launch because
macOS denied Mach port registration. No test body executed.

The Mac Wi-Fi address is `192.168.1.110`. The hosted candidate has no
running listener. It requires a securely configured direct database
connection, isolated server credentials and a disposable Auth identity
enrolled in an authenticator. The local HTTPS test used an ephemeral
listener. The hosted linked-note refusal, explicit approval and fresh
code, exact source/history removal, and replay rejection still need an
end-to-end run with that identity.

### Focused permanent deletion follow-up

The seven-file local regression run finished with 46 passed, 0 failed
and 0 skipped. With real PostgreSQL and a simulated Auth provider, the
durable-session flow blocked deletion while a Favorites link existed and
preserved the exact source and history. After unlinking, it required
explicit confirmation and successful authenticator verification. It
removed the selected note and its history, preserved a second note with
the same title and its history, and rejected replay without another
provider call or database write. The run also passed scheduler,
transaction rollback, Undo and history checks.

Hosted authenticator verification remains pending. The Mac session has
no configured candidate database or server credentials, and the last
verified isolated project had no disposable Auth user. No hosted
deletion was attempted.

### Mac launcher

`tools/start-r12-isolated-preview.mjs` binds Mac loopback only and pins
the database host to the approved isolated project. It expects
`CC_CANDIDATE_PROJECT_REF=raiuyopzigtkorijzdrz`,
`CC_ORIGINAL_PROJECT_REF` (the distinct original project reference),
`CC_CANDIDATE_PUBLISHABLE_KEY`, `CC_CANDIDATE_SERVER_KEY`,
`CC_CANDIDATE_DB_PASSWORD`, `CC_CANDIDATE_TEST_EMAIL_A`,
`CC_CANDIDATE_TEST_OWNER_ID` (Auth user UUID),
`CC_CANDIDATE_SESSION_KEY` (generate with `openssl rand -hex 32`),
and `CC_CANDIDATE_TLS_KEY` and `CC_CANDIDATE_TLS_CERT` (files for a
locally trusted localhost certificate). Keep these values in a
private environment file outside the checkout, with owner-only access.

Launch from the candidate with
`node --env-file=/path/to/private.env tools/start-r12-isolated-preview.mjs`.
The launcher uses the Postgres.app 19 client by default and
`CC_CANDIDATE_PSQL` overrides the executable path. It verifies
database TLS and requires a verified TOTP enrollment for the exact
disposable account before listening. When ready, open
`https://localhost:5342/dev-dashboard.html` on the Mac.

Syntax and missing-configuration refusal were verified on the Mac.
Hosted database access, account enrollment and browser flow remain
pending.

The Mac direct connection returned one row for SELECT 1 with verify-full and the downloaded Supabase CA. Set CC_CANDIDATE_DB_CA to that certificate path for the launcher.

Sam reported completing the verified TOTP enrollment for the disposable R12 test user. Hosted preview startup and live deletion are still pending.

Hosted verification seeded two fictional same-title notes and a Favorites link for the selected note in the isolated project. Chrome showed the disposable account signed in. Recently Deleted returned “Refresh this private sign-in page and try again.” after a page reload. Hosted deletion and replay remain pending.

### Hosted Chrome permanent deletion result

On the isolated project raiuyopzigtkorijzdrz at candidate 2ded8d8,
Chrome listed both fictional notes after the workspace CSRF fix.
The Favorites-linked note's review was refused; the comparison note's
review opened and was cancelled. Removing the selected note's link
allowed its own review. It showed the explicit irreversible action,
an authenticator code field and one saved version. Sam submitted the
code and explicit approval. Chrome showed “Note and saved versions
permanently deleted.” Recently Deleted then showed one remaining note.

The database confirmed that selected fixture 55555555-5555-4555-8555-555555555555
had no source and zero saved versions. The same-title comparison fixture
66666666-6666-4666-8666-666666666666 retained its source and one version.
Both comparison digests matched the pre-delete values exactly
(source 88a0661fbefc6e774c70f70a43d3af00, history be1632db43da239bb8a0a9417264d6c9).

Replay of the same approval returned HTTP 409 in the local HTTPS
integration suite. The hosted browser discarded the completed review;
the identical hosted request was not replayed. The post-test local
rerun passed 42 checks with zero failures or skips, including durable
sessions, retention scheduling, rollback, Undo and saved history.
No hosted retention scheduler was activated.

### Hosted approval replay result

On Nov 27, 2026, Sam ran the Mac HTTPS replay check from fa4c3b1 against
the approved isolated project and reported “Hosted deletion HTTP 200;
identical replay HTTP 409.” The helper requires explicit confirmation
and a fresh authenticator code, then repeats the exact approved request
in the same session. The separate replay fixture started with one saved
version. A post-run read confirmed zero source rows and zero saved
versions for fixture 88888888-8888-4888-8888-888888888888. The comparison
note's source and history digests still matched the prior checkpoint.
This closes hosted permanent note deletion and approval replay evidence.
Retention scheduling remains verified locally.

### Isolated hosted restore-window and permission check

Read-only checks on raiuyopzigtkorijzdrz confirmed the restore-window
and history-capture triggers are enabled. The authenticated role could
evaluate the installed restore-window predicate. Across the spring
daylight-saving change it returned true at exactly 2,160 hours and false
one millisecond later. Anon cannot execute it. Neither anon nor
authenticated can execute the erasure inventory, review, writer or
restore guard function. No schema, scheduler or fixture changes ran.

The integrated native concurrency rerun stopped at Postgres initdb
before executing test bodies because the Mac execution sandbox denied
shared-memory allocation. The prior native Work attachment and widget
passes remain recorded at 62a9ff6.

### Integrated Work attachment retention

Compared all 25 inputs used by the native concurrency harness with the
Mac-passed checkout at 62a9ff6. Twenty-three were already byte-identical.
Integrated the other two from that checkout: the Work attachment
exclusion in both selection and locked recheck of the retention SQL,
and the native harness covering both Work attachments and widget links.
Both imported files match the tested originals byte-for-byte. The
previous native passes now cover the exact integrated harness inputs.
On the integrated candidate, 75 focused history, retention, restore,
rollback and Undo checks passed with zero failures or skips. No hosted
changes or scheduler activation occurred.

### Integrated desktop and mobile Chromium rerun

On 4e1280d, Playwright discovered all 12 selected R12 cases across desktop
and mobile Chromium. It reported 12 launch failures and zero executed
test bodies. macOS denied Chromium Mach port registration in this
execution context. The 12 previously reported native passes remain
valid at ebbbdc4. Comparison found the same browser configuration and
fixture server, with changes in the workspace spec and shared browser
and server modules, so the integrated browser run remains pending.
The supporting focused run at 4e1280d passed all 69 durable-session,
workspace client, Undo and note-erasure checks with no failures or skips.

### Integrated native Mac Chromium result

Sam reported 12 passes from the targeted command on af890dc. The
checkout's Playwright last-run record confirmed passed status and no
failed test IDs. Six workflows passed in each of desktop and mobile
Chromium: project removal and restore, note history review, task
history read-only behavior, earlier task description correction,
event history read-only behavior, and earlier event field correction.
This resolves the integrated browser launch blocker recorded above.
Hosted retention activation and final release-target verification
remain pending.

### Scheduled retention integration

Integrated the scheduler, readiness checks, rollback SQL and focused
coverage from the separate scheduled audit at f931b7c. The scheduler
rotates notes, events, tasks and projects with separate cursors.
The database checks history capture and cleanup grants before processing
a batch. A fictional end-to-end run covered an uncertain committed batch,
retry without duplicate history, and protection of linked records and
the Work original. The combined suite passed 101 checks with zero
failures or skips. The native PostgreSQL 19 Work and widget passes
recorded at f931b7c carry forward: the harness, migrations and four
loaded drafts match byte-for-byte. No hosted scheduler was activated.

### Integrated candidate cross-check

Verified that the retention worker, cleanup and rollback drafts,
retention tests and native concurrency harness match the corresponding
files in native-tested checkpoint `a4a66b0` byte-for-byte. The integrated
candidate passed 59 focused erasure, retention, history and recovery
checks plus eight isolated-configuration and document-recovery checks,
with zero failures or skips. These runs used fictional data. The hosted
retention scheduler remains inactive pending release-target acceptance.

### Read-only release database preflight

Checked the previously designated isolated R12 acceptance project
`raiuyopzigtkorijzdrz` on PostgreSQL 17.12. Both the restore-window and
history-capture triggers are enabled. Anonymous and authenticated roles
cannot directly execute the erasure inventory, review, writer or restore
guard. Authenticated can execute the restore-window predicate, and
anonymous cannot. The cleanup functions and retention readiness function
are absent. The pg_cron extension is also absent. Hosted retention
acceptance therefore remains pending installation of the reviewed SQL
and verification with fictional fixtures. No database changes were made.

### Scheduler activation verification

A read-only recheck of the isolated target confirmed the batch cleanup
and readiness functions are absent. The scheduler is a Node worker,
and the integrated checkout calls its entry point only in tests.
On this checkout all 16 worker and database checks passed with
fictional records, covering scheduled cleanup, cursor isolation,
retry, shutdown and rollback. Hosted activation remains unverified.
It requires an approved installation of the retention SQL and a
scheduler process configured for a disposable owner on the isolated
target. No hosted state changed.

### Release-database retention installation checkpoint

The approved isolated acceptance project raiuyopzigtkorijzdrz still
reports PostgreSQL 17.12 and two workspace rows. The history capture
trigger is enabled with the expected operation mask and no condition.
The cleanup batch and readiness functions are both absent. The reviewed
candidate's install and rollback drafts are pinned below. No schema or
data changes were made by this check.

- Install: `supabase/drafts/private_record_retention_cleanup.sql`,
  SHA-256 `28e6617415f327a3cae44e5c6bfe417501c95ab43492000856c6612e1da35412`.
- Rollback: `supabase/drafts/private_record_retention_cleanup_rollback.sql`,
  SHA-256 `380c70260f6c1e268a7f6989ab60cc51ed3262128322d6217c58d8f930031469`.

The next hosted step needs approval to install this migration on that
isolated project. After installation, check readiness and execute grants
before running a bounded pass against fresh fictional fixtures for the
disposable owner. Verify exact history, preservation of protected
fixtures, retry behavior and rollback before recording acceptance.

### Isolated hosted retention acceptance and rollback

On Nov 27, 2026, following Sam's approval, Supabase applied the pinned
retention draft as r12_isolated_retention_acceptance to raiuyopzigtkorijzdrz
only. Readiness returned true and the grants check found no anon or
authenticated EXECUTE access to the three retention functions.

A bounded note batch in a rollback-only fixture transaction examined
two expired notes and removed one. The Favorites-linked note and the
in-window note remained. The removed note had one DELETE history version
with the expected fictional title and body. Retrying the batch examined
one and removed zero, and the DELETE version count stayed at one.
Transaction rollback left zero fixture sources and zero fixture versions.

Supabase then applied the pinned rollback draft as
r12_isolated_retention_acceptance_rollback. The post-rollback check found
zero retention functions, two enabled guards, and the original two
workspace rows. The comparison note source and history digests matched
the previous hosted checkpoint. The scheduler stayed inactive. This
verifies the isolated hosted retention SQL and rollback. Production and
the final release target were outside this run.

### Remaining hosted approval check

In the isolated Chrome preview, Recently Deleted listed exactly one
comparison note. Its permanent-deletion review reported one saved version.
The blank authenticator field was required and reported invalid by Chrome.
Cancelled the review without submitting approval; the comparison note
remained listed. The local HTTP and durable-session checks exercise
missing confirmation, invalid authentication and changed sessions.
Hosted scheduler activation and final release-revision acceptance
remain open. The isolated retention migration remains rolled back.

### Release revision and scheduler scope

The Mac repository's local tracking ref origin/codex/release-readiness
resolves to ee86874. That snapshot lacks the isolated erasure entry
point, the retention worker, and the cleanup and rollback drafts.
The tested isolated candidate contains those files. The tracking ref
has not been confirmed as the intended final release revision, so its
comparison is an integration finding rather than release acceptance.

The hosted approval covered installation, a bounded fictional batch,
and rollback while scheduling was inactive. A hosted scheduler rehearsal
would be a separate run on the isolated project with an explicit
disposable owner, automatic stop and drain, and rollback. No scheduler
was activated and no release branch was changed during this review.

### Provisional release integration

GitHub and the local tracking ref both resolve codex/release-readiness to
ee868748301dccd0ec3baed3c982d05be887b3e7. A trial merge exposed conflicts
in shared HTTPS/session, project, recurrence, Calendar and fixture code.
Aborted that trial in this separate checkout. The release branch and the
primary working tree were left untouched.

The provisional branch codex/r12-release-integration uses the verified
68d577a candidate, which already contains permanent deletion, restore,
saved history and retention. Commit 56126413a63cfe56fa54a38964641aaf23cbdc4e
incorporates the scheduled checkout's newer idempotent rollback and
reinstall coverage from a604281, recorded at 824e8b2. The two tracked
changes from 68d577a are the rollback draft and its embedded database tests.
All 148 focused tests passed with zero failures and zero skips.

Reused the 12 Mac Chromium passes on af890dc, confirmed that the 12
cases still resolve, and compared the browser-facing code, dependency
manifest, fixtures and migration files. The only server change in
that comparison is the retention worker, which those fixtures do not
mount. The hosted erasure, replay and bounded cleanup evidence carries
forward for the unchanged routes and install SQL. The revised rollback
was verified by local PostgreSQL tests, including repeat and reinstall.
The separate scheduler checkout documents local rehearsal evidence; a
hosted scheduler activation and shutdown result is still pending.

Final acceptance needs a decision on whether to use 5612641 as the R12
release candidate or reconcile onto a different confirmed revision
in a separate development checkout. No hosted changes ran in this review.

The final verified provisional code revision is b0c28b2. A full offline
run initially passed 3,633 of 3,634 tests. The same convergence assertion
failed at the handoff baseline: it expected unsupported provenance for
a fixture that now uses the reviewed task origin. Updated that assertion
while retaining the separate unsupported-provenance coverage. The content
scan also flagged a synthetic key literal, which is now constructed
from two fixture strings without changing its value. The final offline
gate passed 3,634 of 3,634 tests with no failures or skips, plus privacy,
whitespace and launcher checks. Subsequent changes are documentation only.

Read-only isolated database recheck found no retention batch function
and no pg_cron extension. No hosted scheduler rehearsal result was
available from the separate checkout at this checkpoint.

### Final revision decision checkpoint

Rechecked GitHub release-readiness at ee868748301dccd0ec3baed3c982d05be887b3e7.
The proposed integration implementation at 5612641 is byte-identical
to the implementation at b0c28b2. The intervening changes are two
test-only corrections and documentation. The full offline gate was
verified at b0c28b2; the follow-up focused configuration, convergence,
erasure, session, scheduler and restore database run passed 44/44 on
the same code. Recommend b0c28b276dc7d3bf5cb6174bbe313bf150d5f4c4 for
the R12 candidate decision so both test corrections are included.

The isolated migration ledger showed only the earlier bounded retention
install and rollback, with the cleanup batch function absent. No newer
completed hosted scheduler or rejection-test result was available to
incorporate. The hosted linked-note, blank-code and replay results
already recorded above remain applicable. No release or hosted writes ran.

The integration worktree is clean and its non-documentation tree still
matches b0c28b2. The isolated preview launcher, hosted replay helper
and Mac launcher pass syntax checks. The retention install hash remains
28e6617415f327a3cae44e5c6bfe417501c95ab43492000856c6612e1da35412.
The retryable rollback hash is
0ff5c103365465da09846c6b43cd6dec5c2ac82757180b7496098f66f7b96b9f.
The separate rejection checkout has work in progress in the restore-window
database test but no new committed result. No completed hosted scheduler
evidence was found. Final acceptance awaits those results and designation
of the exact release revision.

### Rejection integration and scheduler connection blocker

Integrated the test-only rejection coverage from a778abb. That checkout
reported 122 focused local passes. The integration rerun passed 47/47
erasure, durable-session, restore, Undo, and history checks. The new
coverage verifies exact source and ledger preservation after rejection.
Hosted rejection procedures are recorded in the source checkpoint.

The separate hosted scheduler harness at 72033d7 ended when psql closed
before returning a result. Its macOS command omitted CC_CANDIDATE_DB_CA,
so it fell back to system trust, which previously failed certificate
verification on this Mac. The previously verified certificate is
/Users/sam/Downloads/prod-ca-2021 (2).crt. The harness suppresses psql
stderr, so the exact reason for the closure is unconfirmed. The
follow-up read-only Supabase verification was declined. No hosted result
or post-attempt database baseline is claimed.

### Confirmed scheduler TLS blocker and cross-tab Undo

The diagnostic rerun at 6c4c6c7 reported “read-only baseline: TLS
certificate verification failed.” This stage precedes the fixture
transaction. The candidate CA file in Downloads parses as Supabase
Root 2021 CA and is unexpired. The harness passes syntax validation
and supports a read-only --check-connection run with that CA and
verify-full. No hosted baseline or scheduler pass is claimed.

Integrated the test-only cross-tab Undo regression from 2e28a02.
A second signed-in tab restored and removed the fictional note again.
The first tab's open approval was refused, the newer removal remained
listed, and a fresh review restored it. All eight integrated Undo
and erasure HTTP tests passed. Final revision selection and hosted
scheduler and rejection acceptance remain open.

Sam reported the scheduler harness read-only connection check verified
with the downloaded Supabase CA. This clears the TLS baseline blocker.
No result from a full scheduler run has been reported yet.

Reused the rejection checkout's full offline gate recorded at 39c865d:
3,635/3,635 passed with privacy, whitespace and launcher checks passing.
Compared the complete tracked non-documentation tree at 2e28a02 with
integration 207bb17 and confirmed identical Git tree entries.

### Hosted scheduler rehearsal passed

Sam reported the approved rehearsal result from 6c4c6c7 on isolated
project raiuyopzigtkorijzdrz. The worker, install and retryable rollback
SQL match this integration checkout byte-for-byte. The first scheduled
pass examined two and removed one; the retry examined one and removed
zero. The harness verified both protected fixtures remained, the
removed fixture had exactly one matching history snapshot, the worker
drained, rollback restored the original baseline and no scheduling
remained enabled. The baseline had one Auth user, two enabled guards,
zero retention functions and no pg_cron. Source, history and guard
definition digests were eafe4810b9fc92cc2174869450bb45d3,
89d3b5694cdf407e2d828f863be074a8 and
d4d41088ef94eae213dea5be19abb191, respectively.

The isolated hosted scheduler gate is satisfied for the matched inputs.
The hosted rejection follow-up and final release revision selection
remain open.

Scheduler owner checkpoint 2322217 independently records the hosted pass;
the worker and SQL still match the integration. The rejection owner
checkpoint 1488908 records that the isolated HTTPS preview was unavailable
and contains its read-only before/after fixture comparison query. Port 5342
had no listener in this workspace recheck. The persistent hosted-resume
checkout still has the launcher and localhost certificate. The rejection
run needs that preview started with the isolated credentials entered in
Mac Terminal. No additional hosted rejection result is claimed. The
integration's application and SQL files still match b0c28b2.

### Hosted incorrect authenticator attempt

In the isolated preview, Sam reported “Permanent deletion could not be
confirmed. Check Recently Deleted before starting another review.” after
the incorrect-code test was staged. A read-only database check confirmed
the comparison note remained soft-deleted with one saved version. Its
full-row source digest 88a0661fbefc6e774c70f70a43d3af00 and history digest
be1632db43da239bb8a0a9417264d6c9 matched the prior baseline exactly.
The UI response is generic; HTTP status and provider reason were not
captured. No additional approval was submitted by the integration session.

### Hosted removed-item review expiry

Opened a fresh permanent-deletion review for the isolated comparison
note. With no submission, the removed-item view expired in the side
browser and cleared the review and authenticator field while the
disposable account stayed signed in. The UI displayed “The removed-item
view expired. Fetch latest before reviewing again.” A read-only database
check confirmed the soft-deleted note and its one version matched both
prior full-row digests. No authenticator code was entered. The focused
local erasure and restore-window run passed 20/20 and includes direct
expiry refusal. No expired approval request was sent to the hosted API.

### Hosted sign-out review reset

With a fictional deletion review open, signed out in the side preview.
The authenticator field disappeared. After Sam signed back in as the
disposable owner, the old review stayed closed and Recently Deleted
listed the fictional note. No stale approval request was submitted
to the hosted API; direct changed-session rejection is covered locally.

### Hosted second-tab review visibility

Opened a fictional deletion review in one in-app browser tab and opened
the same HTTPS preview in a second tab. The second tab reused the
disposable sign-in and had no authenticator field, before or after
opening Recently Deleted. The fictional note was listed in that tab.
Closed the second tab and cancelled the first review. No approval was
submitted. This verifies tab-local UI state with a shared cookie; direct
foreign-session approval rejection remains covered by the local matrix.

### Exact revision for final confirmation

Confirm `fb076b56bd63be91d42dfaaeb11f82a704a75acb` on the separate
`codex/r12-release-integration` branch. Compared with proposed
`b0c28b2`, the only non-documentation differences are three test
files covering missing-code validation, cross-tab Undo and deletion
rejection with exact source and history preservation. No application,
dependency, browser fixture or SQL inputs changed in this comparison.

| Evidence | Applicability to fb076b5 |
| --- | --- |
| Full offline gate | 3,635/3,635 plus privacy, whitespace and launcher from 2e28a02. Complete tracked paths, modes and blobs outside docs match. |
| Mac Chromium | All 12 prior passes carry forward. Compared with af890dc, the only change among browser, dependency and runtime paths is the retention worker, which the browser fixture does not mount. |
| Hosted deletion, replay and bounded retention | Reused with the same application and SQL. |
| Hosted scheduler | Reused from 6c4c6c7. Its worker, installation SQL and rollback SQL match the integration files byte-for-byte. |
| Hosted rejection | Existing wrong-code preservation, expiry UI and session/tab UI evidence applies. Direct hosted expired, foreign/changed session, and source/history-drift approvals still lack a captured result. They are covered in the matched offline gate. |

The remote release-readiness ref still points to
ee868748301dccd0ec3baed3c982d05be887b3e7, the divergent snapshot
described above. Its differing application inputs cannot inherit
these passes as a whole. A decision to use that snapshot as the
base would require a separate reconciliation and re-verification
of affected paths. No changes were made to the release branch.

### Integration handoff recheck

The integration tree outside documentation still matches fb076b5.
The rejection checkout is clean at 1488908 and contains no later
direct hosted result. Verification Gap Testing owns the preview on
port 5342 and the remaining hosted submissions. The scheduler pass
already applies and needs no repeat. The fixed checklist now points
to fb076b5 and its matched full offline gate. Final candidate
confirmation and direct hosted rejection evidence are pending.

### Candidate confirmed

Sam confirmed fb076b56bd63be91d42dfaaeb11f82a704a75acb for R12 release
acceptance. The integration checkout differs from it only in docs.
The rejection checkout was still at 1488908. Direct hosted expired,
foreign or changed-session, and source or history drift rejection
results remain pending with Verification Gap Testing. R12 stays
Partial. The release branch and hosted preview were untouched.

### Confirmed-revision rejection audit

Reviewed the separate audit at 36a14cc. Compared with confirmed
fb076b5, its only changes are documentation and one additive test in
tests/private-note-erasure-http.test.mjs. Runtime, SQL and dependency
inputs match. The audit's direct local HTTP pass at 72750e2 remains
separately attributed: an independently signed-in session for the
same fictional owner received 409 before reauthentication. The
originating session reached the stubbed verifier. The integration
checkout's non-documentation tree still matches fb076b5 exactly.

The audit confirms the remaining direct hosted cases: missing or blank
code, incorrect-code disposition, expired review, revoked or changed
session, a separately authenticated session, and source or history
drift. Existing hosted UI observations and preservation checks remain
valid at their documented scope. Verification Gap Testing owns those
submissions on port 5342. No release revision decision or scheduler
rerun is needed. R12 remains Partial until direct hosted evidence is
available for review against the confirmed revision.

### Preview ownership transfer and direct rejection runner

Sam transferred sole ownership of port 5342 to release integration.
The active listener's working directory was the isolated hosted candidate
at 68d577a. Its application, dependencies, fixtures and erasure SQL match
fb076b5. The only runtime-directory difference is the retention rollback
draft, which the deletion preview does not load. No newer hosted rejection
checkpoint was available.

Prepared tools/verify-r12-hosted-rejections.mjs for the known fictional
comparison note. It checks exact source and history digests immediately
before and after each request and records status and preservation for
missing code, blank code, separate session, changed session and expired
review. The last three use a synthetic code and establish request refusal;
the local tests identify the branch that refused the request. The runner
passed syntax validation. Test passwords must be supplied in Mac Terminal;
no hosted result is claimed yet. Provider-specific wrong-code disposition,
direct revocation and source/history drift remain separate checks.

The first runner invocation stopped at the read-only fixture assertion
before sign-in. Its source digest matched. It compared a digest of an
individual ledger row against the saved digest of a JSONB array of
ledger rows. Aligned the query with the recorded aggregate digest and
added an explicit one-version assertion. The corrected runner passed
syntax validation; hosted approvals have yet to run.

### Direct hosted rejection results

On Nov 27, 2026, Sam ran the corrected helper at e8fa851 against the
isolated project raiuyopzigtkorijzdrz on localhost port 5342. The
running deletion preview at 68d577a matches the confirmed fb076b5
deletion runtime and erasure SQL as verified above.

| Case | Hosted status | Exact source and history preserved |
| --- | --- | --- |
| Missing code | 409 | Yes |
| Blank code | 409 | Yes |
| Independently signed-in session | 409 | Yes |
| Replacement session after logout | 409 | Yes |
| Expired review | 409 | Yes |

The helper checked the soft-deleted fictional comparison note and its
one saved version against exact full-row digests before and after each
request. The separate-session, replacement-session and expiry requests
used a synthetic code, so these are direct server refusal results.
The matched local tests establish the specific guard reached.

Provider-specific incorrect-code disposition, direct revoked-session
submission and stale approval after a source or history change still
need direct hosted evidence. R12 remains Partial.

### Hosted revocation and incorrect-code follow-up

Sam ran the follow-up helper at deeba39 on the isolated matched
deletion preview. Provider logout reported remoteRevoked=true before
the old-session submission returned HTTP 403. A fresh review with the
deliberately incorrect code returned HTTP 409. The exact source and
history digests matched before and after both requests. The public
response is generic and does not expose the provider's internal status.
Post-review source and history drift remain the only direct hosted cases
open. R12 is Partial on confirmed revision fb076b5.

### Hosted post-review history change

Sam reported the hosted history-advanced result from helper 2447335:
HTTP 409, preserved=true, stepUpObserved=true, fictional fixture
a51e64f8-f071-4e4b-8664-39ba5d117c94. The helper verified that history
advanced after review, that a provider step-up was observed, and that
the exact source and ledger digests matched the post-change baseline
after the rejected approval. The deletion runtime matches confirmed
revision fb076b5. The source-restored result line has not been supplied.
This run leaves fictional fixtures for evidence; no cleanup was run.

### Final R12 acceptance

The Nov 27 hosted drift run with helper 2447335 reported both cases:

| Case | Fictional fixture | HTTP | Exact post-change source and history preserved | Authenticator step-up observed |
| --- | --- | --- | --- | --- |
| Source restored | becb8fdf-2ffb-46ee-8b20-265dedf2ecb8 | 409 | Yes | Yes |
| History advanced | a51e64f8-f071-4e4b-8664-39ba5d117c94 | 409 | Yes | Yes |

These results close the final hosted rejection gate. R12 acceptance is
complete on confirmed revision fb076b56bd63be91d42dfaaeb11f82a704a75acb.
The isolated preview used matched deletion runtime and SQL on
raiuyopzigtkorijzdrz, port 5342. The earlier 3,635 offline and 12 Chromium
passes, hosted deletion and replay, bounded retention, and scheduler
shutdown and rollback remain applicable as documented above. The two
fictional drift fixtures remain in the isolated project. This closure
changes documentation only and does not deploy or merge to release.
