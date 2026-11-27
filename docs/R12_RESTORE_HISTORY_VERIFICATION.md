# R12 restore and history verification

The isolated browser checkpoint builds on `7ce15b6`. The 116 focused cloud checks passed on that base. After the browser fixes, 36 focused Mac checks passed. After the final project test adjustment, 20 focused recovery checks passed.

| Step | Verified evidence |
| --- | --- |
| 2. Restore a deleted record | Mac desktop and mobile Chromium passed exact note restore in the initial run and exact project restore after the final test adjustment. Focused tests cover stale and expired restore denial and selected School recovery. |
| 3. Browse saved versions | Mac desktop and mobile Chromium passed read-only School and project history in the initial run and read-only task and note history after the fixes. |
| 4. Restore selected fields | Mac desktop and mobile Chromium passed note-body and task-description restore while preserving later titles. The earlier physical iPhone Calendar location/details pass still applies to that preview. |

All 14 cases in the original browser matrix have passing observations across the initial run and focused retests. Mac browser results were reported by the owner. The final two passes cover project removal cancellation and exact restored contents on desktop and mobile Chromium.

The intended release candidate still needs verification. General Undo and the retention cleanup and permanent deletion gates remain separate R12 work.

## Undo and retention follow-up

The reviewed removal Undo and version-recovery suites passed with the operation-receipt contract and database restore-window tests. The new owner-private retention rehearsal uses the same exclusive deadline as ordinary restore and reports aggregate counts for fictional tasks, notes, events and projects. It excludes academic recovery snapshots, active records and records still within the recovery window. Duplicate identities and invalid timestamps in scope stop the rehearsal. All 35 focused checks passed.

Step 5 remains open for general reviewed Undo beyond the supported removal workflows. Step 6 still needs transactional cleanup, permanent-deletion reauthentication and explicit handling of linked data and version history. Step 7 requires a designated release candidate and acceptance on that candidate.

A fictional PostgreSQL transaction confirmed that deleting an expired note currently creates a protected DELETE version containing the full original payload. Rollback restored the exact source and removed the transaction's history entry. All four restore-window database checks passed. The current DELETE path therefore cannot serve as permanent erasure. Release acceptance needs a decision on which history and linked data retention cleanup may retain, and a separately reviewed permanent-erasure path for the protected ledger. The rehearsal used only an embedded database.

### Approved history retention rule

Sam confirmed that automatic 90-day cleanup retains saved versions until the user explicitly requests permanent deletion. The embedded SQL rehearsal now also commits cleanup of the fictional source and verifies that its protected snapshot remains. All four restore-window database checks passed. The live cleanup worker, dependency handling and the explicit reauthenticated erasure path (including requests for sources already cleaned up) remain open.

The uninstalled retention SQL draft now provides a bounded, invoker-only cleanup operation for one fictional owner-private note. It requires the exact owner, record, version and removal timestamp, an expired recovery window, and the enabled capture trigger. The four embedded database tests passed, including denied authenticated execution, stale version rejection, disabled capture rejection, rollback, preserved history after commit and harmless retry. Dependency validation, broader record coverage and worker integration remain release prerequisites.

The note cleanup draft now checks same-owner project note references and Favorites inside the same transaction. A fail-fast table lock keeps record writers from creating a reference between the dependency check and cleanup. Fictional legacy references blocked removal and left source and history intact. All four database checks passed. This verifies those two dependency shapes in embedded PostgreSQL. Deployment, independent concurrent connections, other record types, a worker, and explicit permanent erasure remain open.

The uninstalled note cleanup draft supports owner-scoped passes of up to 50 candidates and a cursor that advances past blocked references. An embedded PostgreSQL test verified bounded paging, preservation of referenced and in-window notes and other owners' rows, history retention after commit, and an idempotent retry. All five focused database checks passed. The candidate remains invoker-only and unmounted. Recurring execution, broader type coverage, independent concurrency acceptance and permanent erasure remain open.

Permanent-deletion preparation now has an uninstalled, read-only inventory for one fictional private note. It reports active, removed or history-only state, verified version count and known references without returning note content. Embedded checks verified a referenced note, an already-cleaned source, foreign-owner exclusion and denial to the ordinary authenticated role. All five focused SQL checks passed. The inventory is a database draft only. It grants no erase authority and must be revalidated inside any future erase transaction following explicit review and strong reauthentication.

Sam approved blocking permanent deletion while a note is referenced. The review inventory explicitly reports this block. Unlinking clears it without changing the note, and a rolled-back unlink restores the block. All five embedded database checks passed. The future erase transaction must recheck references under the same lock as deletion and refuse if any remain.

The uninstalled permanent-deletion draft now rechecks the reviewed source state, retained-version count and reference block while holding transaction locks on records and history. A newly added Favorite, changed source state, changed version count or foreign owner blocks the check. All 25 focused restore, Undo and SQL checks passed. This is a preflight only. Exact revision binding, explicit review with strong reauthentication, and transactional erasure of protected snapshots still need to be integrated and verified.

The locked note-erasure recheck now compares a SHA-256 digest of the entire source row and ordered protected snapshots against the reviewed digest. The fictional history-only test alters a saved snapshot without changing the version count and verifies the original review is rejected. Rolling back that alteration restores the original digest. All 25 focused restore, Undo and embedded SQL checks passed. The digest remains confined to the privileged review path. Explicit approval, fresh reauthentication, and transactional erasure are still unmounted.

The unmounted note-erasure review service binds a one-use confirmation to the owner, session, exact record and reviewed revision digest. It requires a positive fresh reauthentication result from a trusted adapter before forwarding the request. Linked records, no confirmation, replay, expiry and clearing during reauthentication all refuse execution. Seven focused service and embedded SQL checks passed. The reauthentication and transactional erase adapters still need implementation before mounting this workflow.

The erasure review now validates a trusted reauthentication result against the exact owner, session, review and action. It accepts passkey or authenticator verification issued during approval and expiring within 60 seconds. The shape follows the isolated R02 critical-write proof, while the provider and transaction adapters remain unmounted. Eight fictional service and database checks passed, including rejection of stale and wrong-intent proofs.

An embedded end-to-end erasure rehearsal now passes explicit approval and fictional reauthentication through the service to the locked SQL recheck. Interruption after the source and history deletes rolls both back. A successful retry erases only the approved fictional note and its versions and verifies unrelated history is still protected. All nine focused checks passed. The embedded harness temporarily changes its own trigger state inside the transaction. Release execution requires a separately implemented scoped ledger operation and the real reauthentication adapter.

The erasure rehearsal now calls an uninstalled owner-only SQL candidate instead of disabling the history trigger. The trigger permits only a note DELETE matching the private scope for the current transaction. Exact revision and reference checks run before the scope is created. The nine fictional checks verify rollback, exact erasure, absence of leftover scope, denied authenticated execution, and continued protection of unrelated history. Release work must update the pinned ledger readiness checks and connect the real reauthentication and session adapters before installation.

The ledger draft now installs and pins the scoped immutability guard as part of the original ledger installation, so the separate erasure draft leaves the expected guard definition intact. Readiness checks the scope table's owner and rejects ordinary-role access. The empty-ledger rollback removes the new table. All 24 focused checks passed, including history browsing and recovery protections, readiness under the combined draft, and refusal after an unauthorized scope grant. These are offline draft changes. An upgrade path for an already-installed ledger and real step-up/session integration remain open.

The scoped erase draft now requires an exact owner/session row and locks it through commit so revocation cannot race the write. Fictional integration covers a foreign session, revoked session, transaction rollback, and explicit erasure of an already-cleaned note's history. All 28 focused checks passed. Provider-backed reauthentication, upgrade of an installed ledger, broader Undo and retention, and release acceptance are still pending.

The uninstalled ledger upgrade recognizes the original pinned draft by its guard and readiness body digests. It preserves existing readiness pins and adds the private erasure scope checks. A fictional database upgraded directly from the `3dfac8c` ledger SQL while preserving every saved history row exactly. Readiness passed after upgrade, rejected an unauthorized grant, and the migration refused a repeat. The 28 focused service and database checks also passed. This does not accept other installed baselines or authorize migration on any hosted project.

The unmounted session adapter composes the R02 durable session manager and authenticator verifier with the note-erasure review. It binds the verifier to the exact approval and revalidates the provider session before writing. The locked SQL receives the upstream Auth session UUID rather than the app's opaque cookie session ID. The fictional contract test rejects a provider session change at the write boundary. All 29 focused R12 checks and 13 R02 durable-session checks passed. Provider traffic and a mounted user-facing erasure route were outside this offline run.

Permanent note erasure now has default-off HTTP prepare and approve routes in the fictional preview. They enforce the existing session, same-origin and CSRF checks, resolve an opaque selection through an injected adapter, require explicit confirmation and an authenticator code, and clear pending review at session retirement. They return only the sparse review and outcome. All 31 focused HTTP, review and embedded SQL checks passed. The fictional HTTP test uses an injected adapter. A real candidate still needs a trusted selection producer, mounted adapter and provider-backed acceptance.

## Parallel retention worker

The isolated retention-worker branch provides a resumable one-owner pass over the fictional note cleanup SQL. Each pass caps work at four independently committed batches of 50 candidates and verifies count and cursor progress. A retry from the last confirmed cursor can revisit blocked references without deleting retained versions or stalling later eligible notes. Seven focused worker and embedded SQL checks passed, including the worker wired to the actual draft in the fictional database. This worker has no timer or hosted registration. Scheduler integration, broader record coverage, and release acceptance remain open.

The separate retention checkout now includes an opt-in scheduling loop for the bounded note worker. It waits a configured interval between finished passes, keeps the cursor in memory across ticks, retries a failed pass from the last confirmed cursor, and drains in-flight work on shutdown. Reports contain only counts and success state. All eight focused timing, worker, and embedded SQL checks passed. No runtime was configured to start the scheduler. Broader record-type cleanup and release acceptance remain open.

The retention worker and SQL drafts now support native fictional Calendar events as well as notes. In the embedded database, the event pass removed just an expired unreferenced native event, preserved its exact saved payload, and left a favorited event, an in-window event, and an imported provider event intact. A repeat removed nothing. All nine focused checks passed. The scheduler remains unmounted and other record types require their own dependency checks.

The isolated retention worker now covers native nonrecurring tasks and plain schema-v1 projects. The cleanup draft conservatively retains a task or project when another same-owner record contains its exact UUID, including legacy and nested references. It also skips recurring tasks and projects with known specialized payloads. All ten focused checks passed. The embedded fixture verified that only the two eligible unlinked sources were cleaned up and that their saved versions remained. Specialized records, installed scheduling and candidate acceptance remain open.

The worker also defers note and project cleanup while a persisted widget alias references the source. The optional association table uses a cascading foreign key, so the cleanup transaction locks it before checking dependencies. The embedded test verified that cleanup preserves the note and its alias, then preserves the exact history when cleanup runs after unlinking. All 11 focused checks passed. The parallel Work attachment branch recorded a successful PostgreSQL 19 two-connection run at `675ddb2`; that result applies to its cleanup implementation. The widget-alias lock on this branch still needs independent-connection and release-target verification.

The widget-retention two-connection PostgreSQL harness is prepared. It checks that an uncommitted widget association makes cleanup return a lock error, that the committed association blocks retry, and that cleanup after unlinking preserves exactly one saved version. The script passed Node syntax checking. Postgres.app 19 was found, but the agent session stopped at `initdb` with shared-memory permission denied. The two connections have yet to run. Run the following in native Mac Terminal from this checkout.

```sh
CC_RETENTION_PG_BIN=/Applications/Postgres.app/Contents/Versions/19/bin node tools/test-widget-retention-concurrency.mjs
```

The owner ran the widget retention harness from checkpoint `d3f167d` in native Mac Terminal with Postgres.app 19 and reported `Widget retention concurrency, unlink and retry passed.` This closes the local two-connection check for the widget association lock. Cleanup refused while the concurrent insert was pending, preserved the committed alias, and after unlinking removed the note once while retaining one DELETE history version. The run used a temporary fictional database. Release-target verification and scheduler activation remain pending.

The retention draft now has a matching schema rollback. After the worker stops and drains, rollback removes only the two cleanup functions. The embedded test verified that a pre-cleanup rollback preserves the note and widget alias. After reinstall, unlink and successful cleanup, a second rollback preserves the DELETE version and leaves the source removed. All 11 focused worker and database checks passed. This covers the local rollback procedure; release installation and activation remain pending.

## Combined retention and erasure verification

A separate checkout of `695418e` tested the default-off note erasure
routes and the opt-in retention worker together. All 22 focused checks
passed, including the installed restore window, exact history retention,
transaction rollback, and encrypted archive recovery. The broader
regression run covered the recovery service, review and verification,
version API, and workspace session HTTP. Both runs used fictional data
and had zero failures and skips. Provider-backed erasure acceptance,
scheduler activation, and release verification are still pending.

The combined checkout now includes the widget-association safeguard
from `f5963ba`. Cleanup keeps records with widget associations and
can process them after unlinking. The combined suite passed all 25
checks, with zero failures or skips. It exercised the revised cleanup
SQL alongside note-erasure review, restore, and version-history checks
using fictional data.

The combined checkout includes the cleanup rollback from `4bc41c9`.
All 25 fictional checks passed. The rollback test verifies that dropping
the cleanup functions preserves the widget alias and note before cleanup,
and preserves the saved DELETE version after a successful cleanup.

The native widget-retention harness was carried over from `d3f167d`
and passed syntax validation here. The owner's native PostgreSQL 19 pass
is recorded at `7e81383` on the worker checkout. That run verified the
concurrent association, unlink and retry against the same cleanup SQL.

The combined checkout now includes the exact history capture safeguard
from `1c82367`. Cleanup verifies the captured history against the removed
source row before committing. All 25 combined fictional checks passed,
including rollback when the recorded history does not match. A native
PostgreSQL 19 rerun stopped at initdb because this workspace denies
shared memory. The earlier native concurrency pass covers the previous
SQL revision. The revised native run remains unverified.

The combined checkout includes the partial-batch regression from
`fdc693e`. The test forces a failure after the second deletion begins
and verifies that both source records and both attempted history
entries roll back. Retry removes both eligible fictional notes once
and retains exactly one saved version for each. The following pass
removes zero. All 26 combined checks passed, with zero skips.
