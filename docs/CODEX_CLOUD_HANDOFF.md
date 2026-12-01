# Curated Chaos development handoff

## R17 approved snapshot retention

New snapshots use 90 elapsed days from capture when the profile has no saved retention setting. Existing snapshots retain their prior behavior. A saved profile setting applies to all of that owner's snapshots. An explicit indefinite choice keeps them indefinitely. Favorites remain protected from routine expiry. At the cutoff, reads and discovery hide expired snapshots immediately.

Apply `private_brief_history_default_retention.sql` after the profile retention draft. The trusted worker can register `startDailyPrivateBriefHistoryCleanup({store, ownerId, onError})` once for each configured owner. It invokes the owner-scoped runner every 24 hours while the worker is running, starting 24 hours after registration, and avoids overlapping runs in the same process. Its stop function clears the timer and waits for an active pass. A trusted scheduler can also invoke `runPrivateBriefHistoryCleanup({store, ownerId, asOf})` directly for each owner and retry the same timestamp when a reply is lost. The worker has no live registration yet.

The isolated PostgreSQL rehearsal verified grandfathered snapshots, the exact 90-day boundary, explicit indefinite retention, favorites, unfavoriting, owner isolation, rollback and lost-reply retries, and a simulated daily tick using the real cleanup runner. Live job registration and final enabled-account acceptance remain open.

## R17 profile retention and discovery handoff

Apply `private_brief_history_profile_retention.sql` after both existing Brief snapshot drafts. The trusted storage adapter persists an owner-keyed duration via `setRetention(ownerId, durationMs)`. Pass a positive duration in milliseconds or `null` for indefinite preservation. The approved default applies to new captures when the profile has no saved setting. A finite policy hides a non-favorite at the inclusive expiry cutoff on both read and discovery. Explicitly removing favorite status from an expired snapshot immediately hides it. The server-only `runPrivateBriefHistoryCleanup({store, ownerId, asOf})` returns a delete count. A caller supplies one trusted owner and retries with the same timestamp. Cleanup uses the saved policy at execution time and serializes with updates to that policy. There is no active schedule.

Snapshot UI integration contract: use signed-in `POST /auth/workspace/brief-history/list` with `{}` and the workspace session and CSRF headers. The response is `{snapshots:[{snapshotId,day,capturedAt}]}`. The list examines the 50 newest retention-eligible snapshots and omits any with no currently readable source section, so it can return fewer than 50. The same ID opens the existing read endpoint, which rechecks access. An unavailable snapshot can have expired or lost access since discovery. History or a list adapter being disabled makes discovery unavailable. The discovery response contains no counts or owner IDs.

The two-hour fixture tests an explicit finite profile policy. The trusted profile setter and cleanup entry point are ready for integration with the reviewed profile controls and an approved scheduler. No browser-facing retention editor or deployment is part of this checkpoint.

## R17 protected Brief snapshot retention

The private storage draft adds a favorite flag and an index for owner-scoped cleanup. A trusted per-owner policy supplies a positive duration in milliseconds or explicitly chooses indefinite preservation. Existing callers without a policy retain their current indefinite behavior. At the inclusive cutoff, reads hide expired non-favorites before cleanup runs. Favorites remain readable subject to existing source rules. Removing a favorite from an already expired snapshot makes it immediately eligible for cleanup.

The isolated PostgreSQL rehearsal upgraded an existing fictional snapshot, denied browser-role storage access, verified owner isolation and the exact expiry boundary, and exercised cleanup after rollback and a lost success reply. The two-hour duration was a fixture. The approved blueprint does not specify a finite duration or a default. Profile configuration, a cleanup runner, and release integration remain open. Apply the retention draft after the existing snapshot storage draft. The snapshot discovery and HTTP contracts have no changes in this checkpoint.

Requested base `c25fd63` was unavailable in the local checkouts and on GitHub. This provisional branch starts from `b79767a` and needs reconciliation with the requested base before integration.

## R17 Brief snapshot capture verification

The signed-in fictional capture regression holds a section access check open, confirms that a concurrent capture returns 409, signs out, and then releases the stale access check. The pending capture returns 409 without a snapshot ID and the store receives no insert. All 517 focused Brief and dashboard checks passed in handler mode, including the embedded PostgreSQL snapshot checks. Snapshot discovery and capture controls in the workspace UI, retention and release integration remain open. Desktop and mobile Chromium verification for the combined Household summary hide and relock cases is tracked separately.

Resume from `codex/private-workflow-checkpoints` in the private repository `LiveCuratedChaos/Curated-Chaos`. Its immediate base is `codex/school-favorites-review` at `d4df3d077097338647db5f2c64190b7de91d2a44`. The original Mac development checkout is on `codex/browser-checks`.

## November 24 development

- **R36** Added a reversible invitation acceptance draft. It binds the hashed token to the intended signed-in account and current issuer, refuses expired or replayed tokens, and rejoins with empty section grants. The checkpoint passed eleven isolated household tests. Trusted issuance, delivery, app entry and real identity acceptance remain open.

- **R36–R39** Prepared isolated SQL drafts for independent Household Approver grants, source-permission-bound comments, primary-guardian roster eligibility and atomic points redemption. All ten household tests passed. The drafts are unapplied outside isolated PostgreSQL. Invitations, dual consent and fresh authentication, managed child entry, verified transition, mention/file integration, reward funding and request controls, donations/refunds, balance visibility and app acceptance remain open.

- **R40** An expired document favorite can no longer show its filename, even when the browser delays its timer. An expired document draft also stops blocking workspace navigation. All 20 library, content-search and encrypted-recovery checks passed.

- **R35** Prepared a reversible, read-only Household Hub SQL draft. The active household picker and selected counts use the existing row policies, omit private and removed records, and stop returning data after departure or session revocation. All six isolated checks passed. The draft still needs a guarded app route and Household Hub UI.

- **R34** Expired manual holding drafts no longer block Finance navigation in a resumed tab. The expired form stays hidden, and reopening starts a fresh read. All 331 holding, budget planner, widget and Finance privacy checks passed. Real brokerage and physical-device acceptance remain pending.

- **R32 / R33** Expired budget and bill drafts no longer block reopening Finance controls before their timers run. A current draft or in-flight request still holds its guard. All 342 related checks passed.

- **R32** The budget period chooser now works immediately after the previous budget or directory expires, even if a background timer is delayed. It preserves the visible date controls and clears old amounts, drafts and approvals. All 343 related checks passed.

- **R30 / R31** Personal Life and Home routine streaks now verify that the series contains the same selected occurrence, including its area and completion state. The read refuses inconsistent snapshots even at the same revision. All 354 related checks passed, including signed-in completion and encrypted recovery.

- **R29** Work task-list browsing now hides expired names and selections immediately and refuses to use them when a suspended tab resumes. Responses cannot extend the five-minute window. All 331 related checks passed.

- **R28** Study Planner rechecks saved availability before showing approval. In a signed-in two-tab test, a newly approved Calendar event blocked the old study proposal and save. The course agenda stayed unchanged, and checking again offered the next free time. All 18 related checks passed.

- **R27** Completed-credit milestones group by original program selection, so programs with the same display title no longer share a credit total. All 50 School read, outline and milestone checks passed.

- **R26** Fictional School and household suggestions now retain their source identity and show the uncertainty to confirm in the review. The open review is hidden if suggestions are disabled. All 56 related checks passed. Live cross-app automation and audit acceptance remain pending.

- **R25** Chase and brokerage previews distinguish HTTP 401 reconnect and 403 access denial even when the provider response cannot be decoded as JSON. All 18 related checks passed using fictional records. Institution-specific live reconnect and refresh remain unverified.

- **R24** The selected Gmail message preview no longer suggests Appointment solely from generic website links or shipment scheduling language. It still recognizes explicit appointment and upcoming-visit wording. All 24 related tests passed.

- **R22 / R23 / R24** The Google Connections preview now gives outcome-specific recovery feedback for Calendar and Gmail using fixed app text. Unrecognized outcomes use the existing generic fallback. All 75 related checks passed. Actual provider reconnect and refresh remain unverified.

- **R01** The latest cumulative Node 26 Mac working-tree run passed 3,573 of 3,577 tests. All four failures were denied socket listeners, and the other three gates passed. Subsequent Calendar and Connections checkpoints passed their targeted suites.

- **R21** Verified that identical Calendar titles and times remain distinct original selections across manual and saved sources. Each source filter reopened the matching event’s own details. All 62 related checks passed. Desktop and phone Playwright acceptance still require a runner with loopback access and compatible Chromium.

- **R20** Signed-in appearance acceptance now covers the reviewed transition from an explicit item accent to Theme default and then to Use section color. The other task with the same title retains section inheritance throughout. All 13 related checks passed.

- **R19** A new Calendar event can interpret yesterday in New York from its title and preview the resulting editable date. Ordinary event approval still applies. All 338 related checks passed. Browser and physical device acceptance remain pending.

- **R18** Curation verifies that task and note totals agree with their complete area counts, including upcoming and priority task sources. Calendar remains an all-area source. All 359 related checks passed.

- **R16 / R17** The selected Daily Brief shows verified due and completed routine totals. Outstanding routines appear before completed ones, so completed occurrences cannot hide a due item within the 20-row display limit. All 379 related checks passed.

- **R15** Smaller-project roll-ups verify each reply against its requested original project before combining tasks. All 35 related checks passed, including signed-in hierarchy navigation and isolated SQL guards. Independent database connections and device acceptance remain pending.

- **R14** The combined project task reader checks that each batched source reply belongs to the requested original course. Swapped replies fail before progress is shown. All 41 related checks passed, including signed-in subproject reads and isolated membership writes.

- **R13** Search interpretation supports previous calendar weeks and months for tasks and events. The preview uses fixed dates, respects the configured first weekday, and handles leap years and year boundaries. All 42 related checks passed, including the signed-in search with no record writes.

- **R12** Recently Deleted refuses short pages and replies with unexpected fields before rendering or offering approval. All 346 focused checks passed, including two-page browsing and an explicitly approved restoration.

- **R01** The subsequent Node 26 Mac working-tree run passed 3,566 of 3,570 tests. The four remaining failures are the native HTTPS password and workspace cases, the Gmail text preview socket case, and the shared-host cookie-jar socket case. All failed at loopback binding. Privacy, staged and unstaged whitespace, and launcher checks passed.

- **R04** Verified in isolated PostgreSQL that narrowing a household grant immediately removes the active session’s old section access and prevents edits even to its own shared records, while independent private records remain editable. All four current-policy checks passed.

- **R01 / R04** The existing restricted-runner mode now covers the staged cookie acceptance suite through the original request handler. It retains socket transport by default. All 71 related checks passed, recovering 20 tests that previously stopped at a denied listener. Release-environment and actual socket acceptance remain separate.

- **R03** Restore review uses the same microsecond-accurate timestamp comparison as approval. A same-millisecond change to a creation or removal timestamp blocks approval, while an equivalent offset permits recovery. All 51 related checks passed, including encrypted archives and isolated PostgreSQL. Separate-device acceptance still requires a verified destination and authenticated sessions.

- **R02** Thirty-four direct-handler HTTPS candidate checks passed. Both native certificate-verified socket checks failed before the handshake because loopback binding was denied. Hosted staging remains paused under the owner’s Mac-only development decision.

- **R01** The offline whitespace gate checks the staged snapshot and working tree independently. Eight focused runner checks passed, including a staged error hidden by a clean working-tree result. The preceding full Node 26 run on the Mac working tree passed 3,544 of 3,568 tests; all 24 remaining failures were attributed to a denied loopback listener. Privacy, whitespace and launcher checks passed. Hosted quota remains unverified.

- **R16 / R17** Detailed week rejects routine totals that exceed the supported saved inventory across all seven dates. Every saved occurrence belongs to one date. The controller keeps the selected-day Brief available while suppressing an invalid weekly response. All 358 related checks passed on Node 26 with the in-process HTTP handler, including the signed-in week response after completing a routine. Browser acceptance remains pending because the fixture cannot bind to loopback in this environment.

- **R16** reused the original task selection when a saved routine appears in both Routines and a task section. Both entries open the same revision. All 360 related checks passed.

- **R16 / R17** the Daily Brief verifies routine totals, completion status, allowed fields and original-task selections before displaying them. The same validation applies to the narrative. All 367 related checks passed.

- **R16** verified the live transport’s owner filter and recurrence projection, plus the signed-in week response after a reviewed completion. The original date showed one completed routine and the successor date showed one due. All 46 related checks passed.

- **R16 / R17** prepared a signed-in desktop and phone browser case for enabling Routines, opening its original task, completing it, and following the next saved occurrence. Playwright discovered both cases. Execution stopped before either case because the fictional fixture could not start.

- **R16 / R17** the local Daily Brief summary now accepts the optional Routines section. It describes due and completed counts for the selected date without repeating routine titles. The summary still renders when the optional source is absent. All 347 related checks passed.

- **R16 / R17** Detailed week shows due and completed counts for saved routines on each exact date when Routines is enabled, including when task and event sections are hidden. Select the date to open its Daily Brief. All 356 focused checks passed, including a layout with Routines as its only visible week section.

- **R16 / R17** added an optional Routines section to the Daily Brief. It shows saved recurring tasks due on the selected date, distinguishes completed occurrences, and opens the original task through the existing reader. Older layouts retain their order and start with Routines hidden. All 436 focused checks passed.

- **R16 / R17 / R18** after a bill save settles, the Daily Brief and Bills widgets drop their old results in the current tab and other open workspace tabs. This includes an uncertain save, since the write may have reached storage. The tab notice carries no bill names or amounts. All 329 related checks passed, including a late Bills response after invalidation and preservation of an open Budget widget.

- **R16 / R17** the Daily Brief announces loading for requested bill schedules. Expiry of a daily schedule clears only its own names and details, so a separately verified weekly summary remains visible until its own deadline. All 325 related checks passed.

- **R19** Calendar event title interpretation accepts the date and category suffixes in either order, including multiword categories. Empty and duplicate fields leave the draft intact. All 323 focused checks passed.

- **R19** extended the new Calendar event title action with an explicit date phrase. It accepts today, tomorrow in New York, or an exact calendar date before the optional category. Invalid dates keep the draft intact. All 323 focused checks passed.

- **R19** added explicit event title category interpretation in the new event editor. A trailing category phrase fills the editable Calendar category and leaves the date and time fields intact. The existing review and approval still apply. All 323 focused checks passed.

- **R19** Quick Add recognizes explicit category phrases for Home, Personal Life, Work and School as existing task areas. The parsed choice appears in the original reviewed editor. Unknown or duplicate phrases are rejected, and ordinary title text is preserved. All 322 focused checks passed.

- **R03 / R32 / R33** recovered two overlapping pay periods across a year boundary. Browsing their original dates reopened distinct expenses recorded on the same day. A reviewed expense updated only its selected period, and replaying the older encrypted archive preserved that change. The budget cursor also normalizes supported timestamp offsets while retaining PostgreSQL microseconds. All 39 related checks passed.

- **R32 / R33** added Browse saved periods to Finances. It lists monthly budgets and exact custom pay periods by creation time, ten per page, with separate links to the original budget and transactions. Overlapping dates and identical database timestamps kept distinct records, older and newer paging worked, and amounts stayed concealed. All 349 related checks passed, followed by the two final paging and panel checks.

- **R32 / R33** added Find saved months to the budget period chooser. A year lookup reads only the twelve possible record IDs. It returns saved months in descending order and opens the chosen original budget or transaction list on request. The 346 related checks passed, including owner isolation, empty years, malformed responses, expired selections and preserving a pending approval.

- **R32 / R33** added Previous month and Next month to the monthly budget and transaction history. Moving to another month hides amounts and keeps the current view type. Pay periods keep their exact chosen dates. The 331 related checks passed, including leap February, year boundaries and active edits or approvals. Desktop and phone-size browser cases are prepared.

- **R03 / R32 / R33** recovered a reconciled monthly budget into a second database. Its split expense counted once at the original manual amount, the posted debit retained its difference, and the budget widget reopened with the original totals. An immediate replay wrote zero rows. After a later expense, the old archive could not overwrite the newer budget. All 42 related checks passed.

- **R03 / R16 / R33** verified that an encrypted backup restores a recurring bill and its confirmed payment. The weekly counts and original daily schedule reopened correctly. Replaying the backup preserved a later payment. A bank-matched payment required the same saved transaction and amount at the destination. All 38 related checks passed, followed by the expanded bank-match check.

- **R12** added separate earlier-title and earlier-description actions for tasks. Each starts in the current editor, retains the other current fields and requires explicit approval. All 359 related checks passed, including a later rename, unchanged checklist and loss of acknowledgment.

- **R03 / R12** verified Undo after encrypted shortcut recovery with PostgreSQL’s version and restore-window triggers installed together. The prior name and filters reopened, the removal time matched its archived version, all three imported entries stayed intact and the earlier archive could not reverse later changes. All 32 related checks passed.

- **R16 / R17** added on-demand paid and unpaid counts in the Detailed week’s Bills section, using the configured rolling or calendar week. Opening a date uses its original Daily Brief. The summary omits bill names and amounts and clears when financial details are hidden. All 334 related checks passed.
- **R12 / R13** added Undo for a confirmed saved-search removal. It selects the exact removed revision in the same tab and opens an ordinary restore review. A newer removal, a lost acknowledgment or an expired selection cannot be used. All 29 panel and HTTP checks passed.
- **R01 / R13** corrected two stale School tests. With School access disabled, active and removed shortcut counts omit School shortcuts, and an earlier selection cannot run. All 22 School search checks passed.

- **R13** supports “open Work tasks due by tomorrow” and other one-sided task and event searches. The preview shows an exact cutoff. A named shortcut retains that date when reopened later. All 28 interpretation and protected search checks and 11 signed-in shortcut checks passed.

- **R03 / R12** A signed-in owner reopened the original shortcut after an encrypted restore, read its earlier name, filters, capture time and recovery time, and used the ordinary approval to rename it. The restored archive had started at revision 8. The rename created one native history entry and preserved all three imported entries. Replaying the old archive offered no write. All 92 related service, history and recovery tests passed on Node 24.22.3.

## Completed November 23

- **R12 / R13** added an editable rename draft from a selected earlier shortcut name. It rechecks the current source and keeps its current filters. Reusing a name makes no write until the ordinary rename approval. All 381 related checks passed, including changes of name, duplicate activation, offline drafts and stale sources.

- **R12 / R13** added Run search with earlier filters to a selected shortcut version. It rechecks the active shortcut and submits its historical filters to the current workspace search. It preserves original dates and the current shortcut. A duplicate click, expired detail, changed source, offline transition or unavailable document scope cannot start a second or unauthorized search. All 71 saved-search and shared panel checks and 309 signed-in controller checks passed.

- **R12 / R13** added View versions on an active named shortcut. Selecting one earlier version reveals its name and exact filters. Reopening a stale selection or using it from a different tab fails. The optional School and document scopes now apply to active and removed list counts as well as version reads. All 477 integration checks passed. All 64 saved-search checks passed with the additional scope coverage.

- **R03 / R12 / R13** added protected history for explicitly named saved shortcuts. Rename, removal and restoration produced the three expected versions. Running or offering an unsaved query produced none. An encrypted archive restored all three with verified provenance. The database and archive refused unrelated results. All 148 related checks passed, followed by the expanded archive case.

- **R01** added local lookup codes for unexpected failures. The offline summary still withholds paths, test names and error contents. On the same checkout, `node tools/check-offline.mjs --locate <entry>` resolves a code to a file and line without rerunning checks. All seven runner tests passed.

- **R03 / R12** verified the removal and Undo audit trail with both PostgreSQL triggers installed. Tasks, notes, events and projects each retained the exact prior active and removed versions. An expired restore left the source and ledger intact, even with a stale application clock. All three database scenarios passed.

- **R12** added Undo removal for a verified private task, note, event or project removal. An explicit Undo opens the ordinary restore review for that exact version. The latest action survives the acknowledgment refresh for up to five minutes. All 382 targeted checks passed, including duplicate note titles, a newer deletion, same-account tab isolation, sign-out and lost acknowledgments.

- **R12** bound the restoration review to the selected Recently Deleted row and its original deadline. A delayed response, a different title or record type, a switched action, or an expired approval prevents any write. All 333 related checks passed, plus four final timer and approval checks.

- **R12** added separate earlier-title and earlier-body actions for notes. Copying just the body preserved the current title in embedded PostgreSQL, and a lost acknowledgment retained the selected draft. All 377 related checks passed. Ten panel checks also passed after clarifying the combined action label.

- **R12** corrected a reproduced daylight-saving error in the School SQL guard. The inclusive boundary is 2,160 elapsed hours in every database time zone. Readiness checks for academic history and common task memberships still require the exact reviewed functions. All 217 focused checks passed.

- **R03 / R12 / R13** recovered a removed School shortcut from an encrypted archive into isolated PostgreSQL with the restore-window guard installed. Only the original reviewed shortcut action returned it to active use. Its filters were exact, an expired shortcut stayed absent, and replaying the archive preserved the newer state. All 16 repository drills passed.

- **R12** prepared a PostgreSQL restore-window guard for private tasks, notes, events, projects and saved searches. It checks elapsed time when the database processes the row and protects its original removal timestamp. All 24 related checks passed, including installation and rollback on fictional data. Hosted installation is pending.

- **R12** bounded School assessment and step restore approvals to their original removal times. The original course history still shows expired entries, with restoration unavailable. All 149 academic recovery and editing checks passed.

- **R12 / R13** aligned removed saved searches with the inclusive 90-day deadline. An expiring shortcut on another page retires its old total and selections. A suspended panel drops an expired restore approval before it can send a write. All 61 related checks passed.

- **R03 / R12** aligned Recently Deleted, widget selections and encrypted recovery on the inclusive 90-day boundary. Removed titles and counts expire with their earliest source. A selected widget action cannot extend its original deadline through approval. All 185 focused checks passed, including exact-anniversary encrypted restoration in isolated PostgreSQL.

- **R16** pages days with more than ten bills. The eleven-bill fixture opened the last bill’s own schedule, returned to the first page and refused to mix pages after an edit. All 369 related checks passed.

- **R16** now opens an individual bill’s original schedule from the Brief. Same-named bills retain separate selections. The original schedule shows its dates, frequency and current payment status. A changed occurrence requires a refresh, and looking at it preserves a pending payment review. All 490 related checks passed with the in-process HTTP transport.

- **R16 / R17** now include an optional Bills due section for the selected Daily Brief date. It reads current payment status only after opening and omits amounts. Concealment, sign-out, expiry and date changes retire the view. Older saved layouts retain their ordering and start with Bills hidden. The focused run passed 482 out of 488 with the default transport. The six listener-blocked cases passed using the existing in-process handler.

- **R13 / R18** now include the optional compact Search widget. Each visible instance opens the protected title search for its configured area. A Calendar widget opens universal search on the Daily Brief. The widget waits for an explicit submission. All 409 focused checks passed, including layout recovery.

- **R13** now supports separate School course and program searches. Choosing a type or reviewing “find courses about leadership” narrows counts, pages and readable selections to that kind. Named shortcuts preserve the distinction through reload and encrypted restoration. All 483 focused checks passed, and the expanded recovery case passed.

- **R12** now offers the earlier due date by itself in task history. The current editor retains the title, description, section, priority and checklist. A date change still requires review and approval. Isolated database tests verified the saved date, the audit record and rejection for an active recurring chore. All 364 related checks passed.

- **R13** now interprets inclusive task and event date ranges. The preview displays both dates and saved searches retain them when reopened on a later day. All 424 related checks passed.

- **R01:** The offline gate reports counts for denied local listeners, assertions that received a listener denial, and unclassified failures. Six runner tests passed. A targeted run of 68 session guard tests classified 12 direct denials and eight wrapped denials. These still count as failed tests.

- **R13 / R18:** Private Document Library files can be favorited, grouped in collections, and reopened from another page or the all-area Favorites widget. Opening inspects current metadata. Reading text and downloading use the original file on request. Renaming, stale views, owner isolation, removal, expiration and encrypted recovery were checked. The 435 related Node tests passed.

- **R13:** School and search result details now offer reviewed favorites for programs and courses. Named collections reopen the original, including after a rename. Selection checks the current owner, access, record kind, revision and expiry. Removing a collection keeps the original favorites. Encrypted recovery reopened both a program and course with identical titles from the same collection.
- **R18:** The optional Favorites widget includes programs and courses when School reads are enabled. School-area filtering and opening the current course notes passed in the signed-in Curation controller.
- **R13:** “Find School records about leadership” previews the program and course title filters. Applying the preview uses the existing protected search. The parser rejects unsupported dates and task status filters for School.

## Verification and blockers

The November 24 full macOS check passed 3,533 of 3,557 tests with Node 24.22.3 and `CC_TEST_HTTP_TRANSPORT=handler`. Of the 24 listener-related failures, 16 directly reported a binding denial and eight received the same denial inside an assertion. Privacy, whitespace and launcher checks passed. The subsequent overlapping-pay-period recovery and timestamp change passed 39 focused checks. Two obsolete School shortcut expectations had failed on the first run and passed after correction.

Playwright 1.65.1 discovered 244 cases. The 26 selected desktop and phone-size cases are pending. This session cannot bind the fictional fixture to loopback, and macOS also denied launch of the pinned headless Chromium. The selection covers Calendar, Favorites, School search, original documents, the compact Search widget, Daily Brief bills, historical note and task text, Undo, saved shortcut history and monthly budget navigation. Local acceptance used fictional records.

## Where to resume

1. On a Node 24 runner that permits loopback listeners, run the two commands below. This session cannot open a loopback listener, and a free hosted runner could not be verified. Use the pinned lockfile and matching Chromium. Record the results under R13, R18, R21 and R32 and in the [local verification record](verification/LOCAL_RELEASE_CHECKS.json).
2. For R03, the separate-device restore still needs a verified private destination and authenticated sessions. For R19, run the two prepared event category cases from the signed-in Calendar workflow on a runner that permits loopback. The browser fixture could not start on this Mac.
3. Keep the [release checklist](RELEASE_CHECKLIST.md) authoritative. Spending stays at $0. Production deployment, owner activation and live provider changes require separate authorization.

```sh
npm run check:offline
npm run test:browser -- --grep 'Calendar day schedule preserves its month|Daily Brief Routines opens|calendar favorite hands off|Favorites widget opens|School title search previews|a favorite document reopens|compact Search widget|Daily Brief bills show|note saved versions remain|Undo removal returns|saved task shortcuts retain|an earlier task description|monthly budget navigation'
```

Earlier Calendar and Favorites contributions passed 432 focused tests. The previous full attempt passed 3,441 of 3,476. Historical logs under `/tmp` belong to the originating Mac. Linux omits the macOS-native Calendar transfer check.

## R12 release integration

The provisional integration at b0c28b2 passed all 3,634 offline tests and is based on the verified hosted
candidate and adds retryable retention rollback. The R12 parallel
verification handoff records test results and the differences from the
observed release-readiness snapshot. Final release-revision selection remained open at that checkpoint. See the later scheduler result below.

The earlier proposed R12 revision was b0c28b276dc7d3bf5cb6174bbe313bf150d5f4c4.
The independent follow-up passed 44/44. The hosted scheduler and any
additional rejection evidence should be attached when available.

Integrated the a778abb rejection tests and verified 47/47 related
checks. Hosted scheduler acceptance is blocked on the rehearsal's
PostgreSQL connection. See the R12 verification record for the CA
path and the unavailable post-attempt baseline.

The isolated hosted scheduler passed at 6c4c6c7 with matching worker and
SQL. Both ticks, exact history, drain and baseline rollback are recorded
in the R12 verification record. Direct hosted rejection remains open.

Sam confirmed R12 acceptance revision fb076b56bd63be91d42dfaaeb11f82a704a75acb.
Its 3,635-check offline result was matched across the entire tracked
non-documentation tree. See the R12 verification record for carried
evidence and the direct hosted rejection cases still open.

Rejection audit 36a14cc matches the confirmed runtime, SQL and dependencies.
Its additional local HTTP cross-session result is recorded separately
from the pending hosted cases owned by Verification Gap Testing.

Sam confirmed that Verification Gap Testing retains sole ownership of
the isolated preview on port 5342. Release integration will incorporate
its direct hosted rejection results against confirmed revision fb076b5
when a checkpoint is available. The matched scheduler pass needs no rerun.

The direct hosted rejection runner at e8fa851 returned HTTP 409 with
exact fixture preservation for missing and blank codes, a separate
session, a replacement session and an expired review. See the R12
verification record for the remaining hosted controls.

The hosted follow-up preserved the fictional note and saved version
after revoked-session HTTP 403 and fresh-review incorrect-code HTTP 409.
Post-review source and history changes still need hosted verification.

R12 acceptance is complete on fb076b56bd63be91d42dfaaeb11f82a704a75acb.
The final hosted restored-source and advanced-history cases each returned
HTTP 409 after authenticator step-up and preserved exact post-change
records. No deployment or release-branch merge occurred.

## R14 focused verification

At `e6de1c5`, 322 focused fictional local tests passed with zero failures,
skips or cancellations. Coverage includes canonical task and academic step
linking, selected project and task views, membership constraints and lock
ordering, original editor handoffs, roll-ups, and convergence contracts.

At `e1d41fe`, 30 focused local tests passed after the project action
buttons were changed to wrap within the row. The Mac Terminal rerun
reported 10 of 10 browser cases passing across desktop and mobile
Chromium. This closes Step 2 browser verification for canonical manual
task membership, academic step links, opening and unlinking typed tasks,
inherited subproject tasks and progress, and Daily Brief project summaries.

The follow-up `node --test tests/*project*.test.mjs` run at `4a035c7`
passed all 376 tests with zero failures, skips or cancellations. This
includes project hierarchy storage and rollback, canonical task membership,
and the original editor and combined-reader boundaries.

R14 stays Partial. This run establishes local evidence for the implemented
paths. The remaining checklist scope and hosted acceptance stay open.

### R14 cross-page original project and task widgets

Tasks and Notes now support optional, independently reviewed widget layouts
under the existing page-widget scope. These were the two signed-in workspace
pages without optional canvases. Project and task widgets use the existing
owner-private source readers and open the original selected records. New
layouts start empty and keep existing Tasks and Notes lists in place.

All 141 focused widget, project-overview, and workspace Brief checks passed
at `339b3e1`. The explicit layout-picker labels at `c98b51c` passed all 17
focused layout tests. The Mac Terminal rerun of
`npm run test:browser -- --grep 'Tasks and Notes widgets reopen'` reported
2 of 2 passes at `c98b51c`, one each in desktop and mobile Chromium.
The scenario verifies reviewed layout saves, persistence across reloads,
and reopening the same original project and task from both pages.

### R14 linked-task progress indicators

The shared project summary now shows an accessible progress indicator in
Search, Daily Brief, and the combined Programs and Projects view wherever
the verified linked-task summary is available. Academic summaries use
the same indicator. It uses the complete verified counts independent
of paging, and omits the indicator when no tasks count. No task or
project writes were added. The original link and edit reviews still
own their existing actions. All 56 focused checks passed.

Remaining work includes canonical lifecycle actions from additional
consumer pages and browser verification of those workflows. R14 stays
Partial.

At `1e113b7` plus test-only assertions, 429 focused fictional checks
passed with no failures or skips. The Search and Daily Brief shared
panel and the Programs and Projects panel each render a 1-of-1 meter
for one verified original, including the inherited scope. The academic
panel renders the same meter without changing academic status or credits.
SQL-backed workflows verified root/child deduplication and reviewed
link, unlink and edit against original records without copies.
The summaries remain read-only and existing review paths own mutations.

The targeted desktop and mobile Chromium run stopped at launch because
macOS denied Mach port registration. Use the following command in Mac
Terminal for the browser evidence on the changed revision:

```zsh
cd ~/Developer/Curated-Chaos/.local/r14-progress-actions &&
npm run test:browser -- --grep 'larger project browses shared subproject tasks|typed project tasks open|manual project source opens|selected project fetches read-only|combined project progress keeps'
```

The first Mac Chromium run passed eight of ten cases. Both original-course
cases timed out at metadata approval. Commit `448d9c3` scopes standalone
School events to their owning panel, allowing the Projects editor to receive
its original-course changes. All 55 focused routing checks passed. Sam
reported both desktop and mobile Chromium retests passed on `448d9c3`;
the saved Playwright run status is passed with no failed tests. All ten
selected workflows now have passing evidence across the initial run and
targeted retests. Overall R14 remains Partial.

### R14 project lifecycle and Household sharing boundary

The signed-in fictional Programs and Projects workflow now has a regression
check for On hold, Completed, and Active transitions through the original
reviewed project editor. Each approval updates the same project revision and
preserves its owner, scope, and unrelated fields. An approval for an outdated
revision returns HTTP 409. All 27 focused HTTP, Household policy and Hub,
and combined-task checks passed.

Household sharing remains open. The Household Hub draft lists task, note,
and event totals only, while the original project and project membership
services require owner-private project, task, and link endpoints. Moving
those endpoints into Household visibility would break existing memberships.
A complete additive flow needs a Household grant for the exact original
project, an explicit decision on which linked tasks can be disclosed and
who may act on them, and live grant checks on reads and reviewed writes.
Those checks must cover revocation, recovery, and all progress consumers
before making shared projects available.
### R14 template drafts

Projects can be used as reusable starting points from the private project
list. The action reads the selected original through its existing verified
selection, then pre-fills the ordinary new-project editor with title,
details, area, and recurring-progress preference. The draft starts Planned.
Approval creates a new project and carries no source identity, relationships,
attachments, asset or career records. Existing named task templates now
verify the returned draft against the exact selected destination, title,
ordered checklist, and expiry before opening the task editor.

All 164 focused fictional panel, template, restore, and workspace HTTP
checks passed on the change based on `9f17087`. The desktop and mobile
browser cases were discovered, but Chromium launch was blocked by macOS
Mach port permissions in the sandbox. The change uses existing projects as
template sources. A dedicated named project-template library remains open.

```sh
cd /tmp/cc-r14-templates.Itzfmv &&
npm run test:browser -- --grep 'a private project template'
```

Mac Terminal passed both project-template cases on `4f8d1eb`, in desktop
and mobile Chromium. The new project saved through the ordinary approval,
started Planned, and the original remained Active. This closes local
browser verification for using an existing project as a template.

### R14 integration candidate

The local integration branch starts from `e6de1c5`, the latest release
integration baseline found in the local checkouts. Candidate `1ee2c9b`
combines the cross-page widgets and labels, progress and original action
handoffs, project lifecycle checks, and project and task templates.
The Step 2 and Step 3 project-row fixes are equivalent. Earlier browser
passes remain evidence for their respective checkouts.

All 57 focused canonical database and HTTP tests passed, including the
reviewed SQL forward and inverse on embedded PostgreSQL and a signed-in
link, unlink and relink workflow. The first full gate exposed nine
controller fixtures that omitted the School control ancestor introduced
by the original-course routing fix. The fixture repair passed all 316
controller checks. The full offline gate then passed all 3,640 tests
with zero skips, plus privacy, whitespace, and launcher checks.

The integrated browser selection discovered 18 cases. macOS Mach
bootstrap error 1100 prevented the browsers from executing any workflow
here. The native concurrency runner uses a temporary Unix socket and
fictional records. macOS denied PostgreSQL initdb shared memory creation
before installation or contention could execute.

Hosted application and schema acceptance remain pending. Confirm the
release revision and separately authorize an isolated fictional R14
database, its prerequisite schema versions, and the forward/inverse
installation window before running hosted writes. Existing R12 hosted
approval and results do not cover the canonical membership package.
Household project permissions and the dedicated named project template
library remain open.

Mac Terminal reported 16 of 18 integrated browser cases passing. The two
shared-source editor cases initially matched multiple project rows. At
`d1eb92f`, the test selects the exact fictional project and the editor
preserves leading newlines. All 28 focused local tests passed, and the
Mac Terminal retest reported 2 of 2 passes in desktop and mobile
Chromium. This covers all 18 selected cases across the two runs. Native
PostgreSQL concurrency and hosted acceptance remain unconfirmed.

Sam reported the prepared PostgreSQL 19 rehearsal passed in Mac Terminal
at integration checkpoint `c725356`. The fictional temporary database
accepted the canonical membership install. The competing connection hit
the expected lock timeout, rollback restored the exact original rows,
retry committed exactly one link, and a stale attempt left the committed
rows unchanged. The original course and project payloads were preserved.
This closes the local native concurrency check. Hosted acceptance still
needs a confirmed release revision and an approved isolated R14 target.

### R14 acceptance checkpoint

The clean integration revision `8a3283fba9173d52fef76a0f280e16cdeaf3b5d4`
passed a fresh 116-test focused run with no failures or skips. Coverage
included the original project and course paths, project-task summaries,
widgets, template workflows, and task-to-project link constraints.
The existing 18 native Chromium passes and temporary PostgreSQL 19
concurrency pass remain recorded above.

Hosted acceptance requires an approved isolated database with matching
prerequisites and confirmation of the application revision. Use the
reviewed `private_common_task_memberships_forward.sql`,
`private_common_task_memberships_ready.sql`, and
`private_common_task_memberships_inverse.sql` package. Verify the
signed-in link, unlink and relink path, concurrent write handling, and
exact source preservation after rollback against that target. No hosted
changes were made for this checkpoint.

R14 remains Partial. The dedicated named project-template library is
still open. Household project sharing needs explicit rules for which
linked tasks a grantee can see and which actions they can take.

### R14 Step 2 completion

Step 2 is complete for canonical project and task linking and original
record opening in the development candidate. On
`85aaf26088755013bb011e4a81c9216c452ed16e`, all 379 project-focused
tests passed. The ten native Step 2 Chromium cases on `e1d41fe` and the
integrated browser and PostgreSQL evidence recorded above cover manual
and academic membership, typed original opening and unlink, inherited
subproject tasks, and read-only summaries. Runtime, browser cases,
fixtures and SQL match the prior integrated checkpoint `c725356`.

The hosted installation and release-revision gates still apply to R14
overall. No hosted changes were made.

### R14 Step 4 template verification

For Step 4, this checkpoint covers project and task templates. On
`459d050`, all 190 focused template, project-panel and workspace-session
checks passed. The earlier desktop and mobile Chromium passes on
`4f8d1eb` verify creating a separate Planned project through ordinary
approval while preserving the original Active project. The integrated
project panel and browser spec differ from that checkout. The two fresh
Chromium cases stopped before page execution with macOS Mach port
permission error 1100.

The dedicated named project-template library remains open. Rerun the
existing-project template cases on this candidate from Mac Terminal:

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && npm run test:browser -- --grep 'a private project template'
```

Mac Terminal follow-up (user-reported): both focused Chromium cases
passed at `de50e93a6e90b859fe234ec56eb737be10b2e253`. The runtime and
tests match `459d050`. This closes the integrated browser rerun for the
existing-project template workflow.

### R14 Step 3 named project templates

The private Projects screen now saves a named template from the project
editor through an explicit template approval. The library stores its own
owner-private record with a name, project title, details, area and recurring
progress preference. Choosing a template opens a new Planned project draft
with the ordinary project approval. Source identities, linked records and
specialized project metadata are excluded. The archive contract recognizes
the new record type.

167 focused checks passed, including signed-in template persistence across
browser sessions, review replay refusal, separately approved project
creation, editor behavior and encrypted archive round-trip. The new desktop
and mobile Chromium cases were discovered. Both stopped before execution
because macOS denied the sandboxed browser launch (Mach error 1100).

From the integration checkout in Mac Terminal:

```sh
npm run test:browser -- --grep 'a named project template'
```

Hosted and final release revision acceptance remain pending.

The asset-boundary fix at `e57b150` passed 199 focused checks and the
full offline gate with all 3,643 tests passing. Privacy, whitespace and
launcher checks also passed.

Sam reported both named project-template browser cases passing in Mac
Terminal on checkpoint `9245472`. Desktop and mobile Chromium verified
that a named template survives reload and creates a new Planned project
through a separate approval. This closes R14 Step 3 local acceptance.

### R14 combined template acceptance

The named library recorded above resolves the earlier implementation
gap. On `387c44a`, 31 focused template and project panel checks passed.
The named browser results on `9245472` carry forward because only handoff
documentation changed. The shared project panel changed since `de50e93`,
so the existing-project template still needs its two browser cases on the
combined candidate. The four-case combined rerun could not launch
Chromium in this environment (macOS Mach permission error 1100).

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && npm run test:browser -- --grep 'a private project template'
```

### R14 hosted acceptance preflight

Development candidate `387c44a` passed 51 focused checks for the canonical
SQL package, signed-in membership endpoints, review boundaries and named
project templates. The existing Mac PostgreSQL contention and desktop/mobile
Chromium evidence remains recorded above.

Reviewed SQL SHA-256 values:

- Forward: `5d475db2c1ce95146608b1eae20b96fd431093d90512c086f883f636489b435b`
- Readiness definition: `bf75ae1f68b963727f7b9c157dcb532d8e301a3bb2e963087af3b1a12453a5af`
- Inverse: `ed62a6aa3b7eecf8435ff3f00ddbfe2464b07e512efb06cd425a04ad689e5773`

The forward package already includes the readiness definition. Run it only
on the approved isolated target after confirming the release revision and
the exact prerequisite catalog. Verify readiness before enabling canonical
links. Use fictional manual and School task originals to check link, unlink,
relink, stale refusal and contention. Compare the original rows and versions
against the expected changes for each operation.

Rehearse the catalog inverse on a clean installation with zero retained
canonical memberships. An unlink can retain membership history, and the
inverse refuses both active and retired membership rows. For a committed
link rehearsal, establish the target reset path before installing and use
that isolated reset for rollback. Verify original rows and catalog after
rollback. Hosted execution needs an exact isolated target, an approved
reset path and installation window, and the confirmed application SHA.
Household project sharing remains a separate permission decision.

R14 template follow-up verified that an unavailable original retires
its selection, including reads already in flight. A fictional regression
changes the template's visibility during overlapping reads and confirms
neither attempt returns the protected details. All 150 focused template,
project-panel and signed-in HTTP checks passed.

Physical iPhone Safari verification at `8a8eb01` covers using an existing
project as a template. The source remained Active with its original open
task linked, and the separately approved Planned project had zero links.
This device evidence predates the dedicated named-template library.

Sam reported both requested existing-project template Chromium cases
passing in Mac Terminal, covering desktop and mobile. The report did
not include the checkout SHA. Together with the named template passes,
this closes the local Step 4 template verification. Hosted acceptance
and confirmation of the final release revision remain pending.

### R14 local acceptance review

Local evidence covers canonical manual and academic project linking and
original-record editing, cross-page widgets and progress, project
lifecycle, named task and project templates, and the temporary PostgreSQL
contention and rollback rehearsal. At `f5818ef`, the additional PostgreSQL
test verified that a Household member with Home access cannot read another
owner's private Home project template or create one for that owner.

Desktop and mobile Chromium passes are recorded for the existing-project
and named-template workflows. A combined rerun at `f5818ef` again stopped
at Chromium startup with Mach error 1100. To refresh the browser evidence
on this revision, run from Mac Terminal:

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration &&
npm run test:browser -- --grep 'a named project template|a private project template'
```

Hosted installation, release revision confirmation and Household sharing
permissions are tracked separately from local development acceptance.

The full offline gate passed all 3,645 tests, including the new PostgreSQL
template case, with zero failures or skips. Repository privacy, whitespace
and launcher checks passed.

Sam reported all four cases passing from Mac Terminal after the
`68e2d28` handoff. The run covers the named-template and existing-project
template workflows in desktop and mobile Chromium. Local R14 verification
is complete for the implemented workflows. Hosted and release gates
remain open as described above.

### R14 release decisions

The GitHub release-readiness ref resolves to
`ee868748301dccd0ec3baed3c982d05be887b3e7`. The proposed R14 application
revision is `f5818ef61392c47953269bb01f736fe3e9ce3746`. The local acceptance
checkpoint `3dfb932858335f20d9adb7eb7fc7e55bebb16854` differs from that
application revision only in the checklist and handoff.

Hosted rehearsal awaits confirmation of the application revision and an
approved isolated Supabase target, reset path, and installation window.
Household project sharing awaits a decision on visibility and actions for
linked manual and academic tasks. Existing private access remains the
verified behavior.

### R14 owner approval and hosted target discovery

Sam approved the proposed application revision
`f5818ef61392c47953269bb01f736fe3e9ce3746` and keeping projects private
for this release. Household sharing is outside this R14 acceptance scope.

Read-only catalog discovery found both non-production Supabase projects
active. The general isolated development project (`fngauurauwvbawlfzbbe`)
and R03 restore test project (`raiuyopzigtkorijzdrz`) both have the core
workspace tables. Neither has been authorized as the R14 write target.
Prefer the general isolated development project if reserved for fictional
R14 work, with a verified pretest snapshot and restore path before any
committed rehearsal. Confirm the target and exclusive window. No hosted
changes were made.

### R14 hosted catalog result

Sam approved exclusive R14 use of `curated-chaos-dev-isolated`
(`fngauurauwvbawlfzbbe`). Read-only preflight matched the reviewed
legacy task-link, recurring chore and hierarchy writer hashes. The
School recovery readiness function returned false. Its body hash was
`53f093e71e89c7a4309700a2fde367b3` versus the required
`5ccdd01d242af0faaaf47502ce3b9bb3`. The R14 forward package would
refuse that catalog. The separate R03 restore project lacks the
readiness function entirely.

The hosted gate is blocked on the School prerequisite. Repairing that
existing subsystem expands the approved rehearsal. Obtain approval
before changing it and verify a recovery path first. No snapshot or
restore was verified, and no hosted writes were made.

Sam approved the School prerequisite repair on the isolated R14 target.
Catalog comparison identified older School record readiness and recovery
guard definitions plus the missing School tombstone restore readiness
function. The approved application candidate passed all 41 focused local
School records, School recovery and canonical membership database checks.
The available hosted integration exposes a project restore action but
does not expose a backup inventory or a verified snapshot restore result.
Hosted writes remain pending a verified backup and recovery path for this
specific target.

### R16 Step 3 selected-day bills

At `8238b52`, all 22 focused Daily Brief bills, finance widget, bill
schedule and signed-in bill workflow checks passed. Coverage includes
recurring due dates and saved payment status for the selected date,
paging an eleven-bill day, refusing a stale page after a schedule edit,
and opening each same-named bill's exact original. Existing read-only
details omit amounts and clear on financial concealment.

The existing selected-day bill browser case was discovered for desktop
and mobile Chromium. Both launches stopped with macOS Mach port
permission error 1100 before either case ran on this revision.

Sam reported both Mac Terminal Chromium cases passing at `8453a06`.
Playwright's last-run record shows a passed run with no failed test IDs.
The browser case verifies the selected-day original schedule and
financial concealment. The focused tests cover recurrence, payment
status, pagination, and exact selection among same-named bills.
R16 Step 3 local acceptance is complete.

### R16 Step 4 Routines

At `20d9a05`, all 381 focused Daily Brief, controller, narrative and
Detailed week checks passed. The checks cover selected-day due and
completed counts, original task selections, and the next saved
occurrence after reviewed completion. The desktop and mobile Chromium
cases both stopped before execution with macOS Mach port error 1100.
Rerun from Mac Terminal with
`npm run test:browser -- --grep 'Daily Brief Routines opens'`.

The R16 Step 2 browser traces showed two project overview requests while
saving two fictional projects from Tasks. The save callback refreshed
the overview even when the page had no visible summary that used it.
Initial loading and post-save refresh now share the same visibility
condition. All 459 focused controller, project and HTTP checks passed.
Port 5316 was free during the retry. Chromium still stopped before
the browser assertions because macOS denied Mach port registration.

R16 Step 4 local acceptance is complete. Mac Terminal passed the mobile
case on the initial run and the desktop case after `8c4bcc9` made the
test wait for the selected date. The latest Playwright run reports
passed with no failed test IDs. The 381 focused checks remain applicable
because the recurrence retest change only touched the browser test.

### R16 Step 6 independent source expiry

The Daily Brief narrative now retires expired Projects and School facts
independently. The current selected-day facts remain visible, and the
summary schedules the next deadline after removing an expired source.
All 351 focused narrative, controller, week and bill checks passed,
including a project-to-School-to-core expiry sequence.

Step 6 still needs the remaining approved source integrations and
combined end-to-end acceptance. Step 7 needs permission-filtered
Household record inputs for the selected date and confirmation of the
release revision.

R16 Step 6 keeps explicit Projects and School outage notices visible
at every narrative length. The length preference limits verified facts
without hiding outage messages or displacing available date facts.
All 363 focused checks passed. Additional domain sources and their
original-record links remain open.

Combined Step 6 regression coverage exercises selected-day task, event,
note and routine facts through independent Projects and School expiry.
A routine already counted as a due task is identified as a breakdown
without repeating the task title or increasing the due-task total.
All 88 focused narrative, workspace Brief, controller, bill and week
checks passed. Broader source inputs and original links remain open.

The expanded Daily Brief Bills section now contributes a verified
selected-date bill count to the narrative after the user opens the
schedule. The count is independent of paging. Bill names, payment
amounts and selections stay in the underlying schedule. Concealment,
a changed date, or expiry removes the count. All 355 focused narrative,
bill, controller and finance widget checks passed.

### R16 Step 5 browser retest

On top of `edaa2e8`, the fictional weekly bill case now opens a
different date from the weekly bill count and verifies the original
schedule in that day's Brief. The routine case checks both today's
completed count and tomorrow's due count before opening tomorrow.
The fixture server started, but all four Chromium cases stopped at
browser launch with macOS Mach port registration error 1100. No browser
assertions ran. The previously reported 476 focused passes remain local
evidence. Sam reported all four checks passed in Mac Terminal on the
`ee8f2ce` test checkpoint. This closes Step 5 local browser acceptance.

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && npm run test:browser -- --grep 'Daily Brief bills show|Daily Brief Routines opens'
```

### R16 Step 6 Home task context

The Daily Brief identifies scoped cleaning tasks, grocery items and
saved delivery status on their existing task rows. Task totals and
original task controls are shared with the existing list. Tracking
references and refund notes stay out of the summary. All 379 focused
controller, server, narrative and week checks passed, including a
delivery row with one title and the original task control. Broader
source integrations and Household selection remain open.

R16 Step 6 now identifies saved Work shifts on their existing Calendar
rows in the selected-day and upcoming Brief sections. Each shift keeps
its original event selection and contributes once to the event count.
Other category labels and event details are excluded from this marker.
All 381 focused Brief, controller, narrative and week tests passed.

### R16 Step 6 saved Work shifts

Today's and upcoming event lists label confirmed saved Work Shift
categories. The existing event row supplies the time, original
selection and count. Titles alone do not classify an event as a shift.
All 382 focused storage, Brief, controller, narrative and week checks
passed. Broader source coverage and Household release verification
remain open.

The focused Work shift controller check confirms that the summary
renders one shift label and the saved time range. It keeps the location
out of the Brief until opening the exact Calendar event with its
original selection. All 383 focused checks passed. This is local
controller evidence. Release-candidate browser acceptance remains open.

R16 Step 6 now links the narrative to an explicitly opened saved email
page when that page contains copies received on the selected New York
date. It labels the count as limited to the open page and updates when
the page changes, is hidden, or expires. The summary exposes no subjects,
senders or message text and initiates no provider reads. All 359 focused
saved-mail, Daily Brief controller and narrative checks passed.

The Daily Brief controller retest also verifies that opening a fictional
saved-email page adds its matching-day count and source link without
copying subject or sender. Hiding the page removes both from the
narrative without another read. All 360 focused checks passed.

The saved-email source link now has a prepared desktop and mobile
Chromium check. It verifies the selected-date count, original panel
link, hide behavior and one explicit saved-copy request. Chromium
discovered both cases but stopped at macOS Mach startup error 1100
before either ran. The related controller, narrative and saved-mail
regression run passed 361/361.

R16 Step 6 labels Home maintenance on existing Daily Brief project rows
when the verified overview includes an asset summary. The label uses
the same original project selection and adds no second row or read.
Usage, warranty and asset label remain out of the Brief row. All 354
focused controller, project overview and narrative tests passed.

Sam reported both desktop and mobile Chromium cases passing for the
selected-date saved-email link prepared in `482553a`. Playwright's
last-run record shows passed status with no failed test IDs. This closes
local browser acceptance for the saved-email count, source link and hide
behavior.

### R16 combined source browser acceptance

The desktop and mobile Chromium case for the selected-date saved email
link now combines an unavailable School overview (fictional HTTP 503)
with an explicitly opened email page. It opens the saved source, hides
and reopens it, then advances the browser clock past the email expiry.
It checks that the link clears while the selected date, saved task and
School outage notice remain. All 401 focused local checks passed.
Both browser cases stopped at macOS Mach port startup error 1100
before running any assertions.

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && npm run test:browser -- --grep 'Daily Brief links selected-date saved email'
```

Step 6 remains open for the remaining approved source summaries and
their original links, including pending approvals and selected
finance and School insights beyond the current saved overviews.
Step 7 Household selection and release-revision verification remain open.

R16 Step 6 now links the Daily Brief to an explicitly opened saved
financial account view with a count of copies. The summary omits
account names and amounts and makes no provider request. The link
requires a current open view and respects financial concealment.
All 357 focused checks passed. The combined School outage and saved
email expiry Playwright scenarios at d725429 were discovered for both
Chromium profiles. macOS denied Mach port registration before either
test body ran, so combined browser acceptance remains open.

Sam reported both combined source cases passed in Mac Terminal for the
test introduced at `d725429`. Desktop and mobile Chromium verified the
selected-date saved-email link, its removal on expiry, and continued
display of the saved task and School outage notice. This closes that
combined browser scenario. The saved financial account link introduced
at `f87b5d9` has separate focused local evidence.

R16 Step 6 adds Pending Approvals for active private Brief reviews in the
current tab. Each entry links to its existing approval panel. Finance links
to the explicitly opened saved account and transaction views. Transactions
count only copies on the open page dated for the selected day. School
summarizes verified current course statuses and links to the saved School
section, where the original course can be opened. All 364 focused checks
passed. The desktop and mobile Chromium run stopped during browser startup,
before any assertions. Browser verification remains open.

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && npm run test:browser -- tests/browser/workspace.spec.mjs -g 'links opened finance|saved School section contributes'
```

The Finance and Pending Approvals browser test now waits for the Brief
date before seeding its selected-day transaction. All 346 focused
narrative and controller checks passed on `8b04067`. Playwright
discovered four Finance, Pending Approvals, and School cases across
desktop and mobile Chromium. The sandbox retry hit macOS Mach error
1100 before browser assertions. The native rerun command above applies.

The existing Household Hub draft provides membership-filtered choices
and aggregate counts. Step 7 needs permission-filtered records for a
selected date, so aggregate counts alone cannot supply the Household Brief.

The rerun at `ff0b312` discovered all four Finance, Pending Approvals,
and School cases. All four stopped at Chromium startup with macOS
Mach port permission error 1100 before running assertions. The Mac
Terminal command above targets this exact set. The Household Hub SQL
currently returns section/type aggregates and viewer-owned counts. It
does not return selected-date records or original-record selections.

### R16 Step 7 selected-date Household source

A reversible local SQL draft now returns counts of permitted shared
tasks due or completed and events starting on a selected date. It
reuses the current session, membership, section grants and record
policies. An authorized empty date returns zero counts. An unavailable
household returns no row. The draft does not expose titles, identifiers
or original-record actions. All 14 focused Household policy, Hub and
Brief HTTP checks passed, including a changed section grant, removed
membership, other household, private record exclusion and rollback.

Connecting the selected Household to the Daily Brief still needs a
lock-aware server adapter and browser verification. The SQL was used
only in the fictional local database.

The same browser command now also checks that an expired saved-account
link clears independently while the selected date and valid transactions
remain. Focused transaction checks cover the selected date, page changes,
filters, and expiry. The existing native rerun command still applies.
The in-sandbox Chromium retry reproduced Mach permission error 1100
before assertions on both profiles.

Sam reported four Mac Terminal Chromium passes for the Finance,
Pending Approvals and School rerun. Desktop and mobile passed the
source links, pending event review and independent account expiry
scenario prepared at `e446e6c`. This closes the local Step 6 browser
rerun. Step 7 still needs Household Brief integration and verification
on the confirmed release revision.

R16 Step 7 now has a tested selected-day adapter for the draft Household
counts. The adapter requires an explicit visible-section list. SQL
intersects that list with the signed-in viewer's active membership and
section grants. The adapter distinguishes zero counts from an unavailable
Household and rejects surplus response fields. All 19 focused local
checks passed. The Daily Brief still needs to resolve the viewer's current
lock state on the server, pass that scope to the adapter, and wire up the
Household selector. The draft is local only.

R16 Step 7 rerun passed all 19 focused local API, Household policy, Hub
and Brief HTTP checks at `c3d697f`. The private session handler in this
checkout does not yet include the R13 lock implementation. Wire the
Household adapter into the integrated lock-aware handler before exposing
it in the Brief. Section eligibility must come from current server lock
state and be intersected with the SQL membership and section grants.

The Work shift browser case at `c3d697f` first found port 5316 in use.
A retry started the fixture and found both cases, but macOS Mach port
error 1100 stopped Chromium before assertions. Native rerun:

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && npm run test:browser -- --grep 'opens the exact saved Work shift'
```

The Household Brief adapter can now list the viewer's active Household
choices through the existing Hub draft. It keeps same-named households
distinct, rejects duplicate IDs and oversized results, and leaves an
empty membership list distinct from an unavailable response. All 20
focused adapter, policy, and Brief checks passed. The selector still
needs the signed-in server route, current lock scope, and UI wiring.

The extra original Work shift browser test at `c3d697f` reached both
Chromium profiles in the local run. macOS stopped both browsers at Mach
permission error 1100 before assertions. The four accepted Finance,
Pending Approvals, and School cases remain recorded separately.

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && npm run test:browser -- tests/browser/workspace.spec.mjs -g 'exact saved Work shift'
```

The Mac Terminal Work shift run saved the event, then both profiles
timed out with a blank Brief date after navigating back. The corrected
case saves the shift for tomorrow and explicitly opens that day using
Show date before asserting the original event. The corrected case passed
syntax validation. The sandbox rerun hit Mach error 1100 at startup,
so the same Mac Terminal command is needed for browser acceptance.

The second native Work shift run reached the selected date input but
found no event row. The case now waits for the selected day's events
heading, creates the shift on that Brief, and verifies the confirmed
save before asserting exactly one row and opening the original.
Syntax and diff checks passed. Browser acceptance still needs the
native rerun.

Both native Work shift snapshots confirmed the event save and exposed
the refresh error: “Permitted sparse widget titles required.” The
Work shift marker was emitted in the shared schedule widget projection
as well as the Daily Brief event projection. The strict widget verifier
rejected that extra field and prevented the Brief from loading. The
marker is now confined to Brief event rows. The regression exercises
the combined projection and widget verifier. All 357 focused checks
passed. Desktop and mobile browser acceptance still needs a native run.

The native rerun on `dece489` passed on desktop and mobile Chromium.
Both profiles confirmed the save on the selected date, found one
labeled Work shift, and opened its original Calendar event. Playwright
recorded a passed run with no failed test IDs.

### R16 Household server lock guard

The Household Brief reader now requires a server-provided unlocked
section resolver. It forwards only eligible Brief sections to the
signed-in SQL reader and discards results if that scope changes in
flight. Unavailable scope fails closed. All 23 focused local checks
passed, including selected-day SQL, revocation, and rollback.

The owner-approved R13 lock implementation is at `729466f` in
`r13-document-lock`. This integration checkout lacks that handler.
The new reader remains off the HTTP/UI paths until wired to the
integrated session and authoritative locks. Household selection and
combined browser acceptance on the confirmed revision remain open.

At `c190c1c`, the combined R16 regression passed all 410 selected
checks. This covers the existing Brief sources and the isolated
Household SQL and lock-aware reader. R13 acceptance is recorded on
its separate branch at `854f85f`. Step 7 still needs that lock runtime
integrated with the signed-in Household route and selector. Before
using the Household draft on a release target, its authenticated RPC
must enforce current lock visibility itself or be callable only by
the trusted server, so a caller-supplied section filter cannot
substitute for the authoritative scope.

The signed-in Household Brief choices and selected-day HTTP routes now
use that reader. They require the existing same-origin and CSRF checks,
reject client-supplied lock scope, and discard counts after a relock.
All 144 focused session, date and Household reader checks passed.
The routes require an explicitly supplied resolver, so the launcher
still needs to connect the authoritative R13 resolver before the
Household selector can be accepted on the combined candidate.

### R16 Household lock resolver integration

The development-only private session launcher now accepts
`--allow-private-household-brief` with the private dashboard, Brief
read and selected-date flags. It resolves scope through R13's
`cc_unlocked_search_sections` RPC using the current workspace session.
The Household reader checks that scope before and after each day read.

In an isolated database, install the Household Hub draft and the R13
`private_scoped_search.sql` draft before `private_household_brief.sql`.
Where the R13 draft is already installed, apply only the revised
Household Brief draft. Its counts intersect the requested sections
with `cc_private.search_section_unlocked`, current membership and
existing section grants on every call. Roll back the Household Brief
draft before rolling back R13. No hosted database changes were applied.

All 89 focused checks passed, including the launcher, direct signed-in
SQL with a locked or expired section, grants in a different session,
and relock during a request. Household UI and combined browser
acceptance remain separate R16 work.

### R16 Household selector

The opt-in Brief now lists the signed-in viewer's available Households
and reads counts for the current selected date. Date changes clear the
prior counts before rechecking the selected Household. The panel clears
counts on relock broadcasts, offline, sign-out, and before periodic
permission checks. Membership loss removes the affected choice and
late responses cannot restore a cleared view. All 463 focused panel,
controller, session, and fictional Household SQL checks passed.
Browser acceptance on the confirmed release revision is pending.

### R16 combined Household browser verification

The fictional Playwright scenario covers the private Daily Brief alongside
two Household choices, switching the selected date, and clearing counts
after relock while an earlier reply is held in flight. The browser fixture
uses the signed-in Household HTTP routes. The separate in-process checks
exercise the launcher and actual R13 SQL lock enforcement.

All 338 combined local checks passed. Playwright discovered both profiles
for the new Household scenario and the existing private Work shift case.
This environment returned EPERM when binding loopback port 5316, so
Chromium assertions could not run. Native Mac Terminal rerun:

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && ../../node_modules/.bin/playwright test tests/browser/workspace.spec.mjs -g 'switches households and dates|opens the exact saved Work shift'
```

On the native Mac rerun, both private Work shift cases passed. Both
Household cases reached the correct new-date count, then stopped on
an incorrect expectation that a still-open task would disappear.
The corrected test checks the selected-date events heading and keeps
the open task in Due and overdue tasks. All 17 focused checks passed.
Only the two Household cases need to be rerun:

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && ../../node_modules/.bin/playwright test tests/browser/workspace.spec.mjs -g 'switches households and dates'
```

Sam reported 2 of 2 Household Chromium cases passing on `ff78aba`.
Playwright's last-run record shows passed status and no failed tests.
Desktop and mobile verified Household and date switching, retained
private overdue tasks, and rejected counts returned after relock.
Together with the preceding two private Work shift passes, this closes
R16 Step 7 local acceptance. Hosted SQL and broader release acceptance
remain pending.

Sam approved R16 application revision
`ff78abad744d72cb628ad53401f7eac5aa0b4a75` for hosted acceptance.
Checkpoint `7b1243d` differs only in documentation. Final acceptance
requires verifying the Household Brief SQL and R13 lock enforcement on
a confirmed isolated target. No hosted changes were made.

### R16 isolated hosted SQL acceptance

Sam approved the Household Hub and Household Brief migrations for the
isolated R13 test project `raiuyopzigtkorijzdrz`. Applied
`r16_isolated_household_hub` followed by `r16_isolated_household_brief`
from the approved `ff78aba` checkout. Catalog verification confirmed
all three installed functions run with invoker rights, grant execution
to authenticated, and deny anonymous execution.

A rollback-only fictional hosted fixture verified the authenticated
Household picker, zero counts while locked, one due task when Home was
unlocked, zero on a different date, and zero after scoped relock.
The post-rollback check confirmed the fictional account was absent.
Hosted SQL acceptance passed. A browser run against the configured
hosted-backed application remains unverified. The prior Chromium
passes used the local fictional fixture.

The hosted-backed browser preview on port 5312 accepted disposable test
account B and listed the fictional R16 Browser Household after reload.
The selected November 28 fixture task was excluded while Home was
locked. Switching to November 29 refreshed the selected-day count to
zero. The preview at this revision reads R13 lock state but does not
expose the R13 unlock and relock routes. The separate R13 HTTPS launcher
exposes those routes but does not serve the R16 Household Brief. The
positive unlocked count and subsequent relock still need browser
acceptance in a combined application using the same session. The
fictional fixture remains in the approved isolated project for retest.

### R17 Step 3 narrative preferences

At `3f3a398`, all 409 narrative, layout, storage, HTTP and controller
checks passed. Reviewed length, detail and tone apply independently
of theme and respect hidden sections. The desktop and mobile Chromium
cases were discovered, but macOS Mach port error 1100 stopped both
before assertions. Native acceptance:

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && npm run test:browser -- --grep 'reviewed narrative preferences'
```

## November 28 cross-chat integration

This chat owns the combined release checklist and handoff. The Mac
integration baseline is `979cd0d`. The four shared links are snapshots.
Record new worker evidence with its tested revision and environment.

| Worker | Latest evidence | Remaining |
| --- | --- | --- |
| [iPhone Zoom Test](https://chatgpt.com/share/6b0b53c5-6e50-83ea-a0e3-74089def01f9) | R16 local desktop and mobile Chromium passed for Work shift opening, Household/date switching and discarding counts after relock. Recorded at `7b1243d`. | Section layout is Step 1. Step 4 covers remaining approved sources, permission-filtered Household information and cross-source summaries. |
| [Verification Gap Testing](https://chatgpt.com/share/6b0b53d7-e430-83e9-9b9e-8a765ac30362) | R17 Step 3, 409 focused checks passed for length, detail and tone at `979cd0d`. | Desktop and mobile Chromium stopped at macOS launch. |
| [Report R53 status](https://chatgpt.com/share/6b0b53e7-9af0-83ea-ba0b-b869a6b861e6) | R17 Step 2, 99 focused checks passed for saved date views on `3f3a398`. Evidence from `828cc7b` is incorporated in this branch. | Desktop and mobile Chromium stopped at macOS launch. See [Step 2 verification](R17_STEP_2_VERIFICATION.md). |
| [Finish R02 Mac Test](https://chatgpt.com/share/6b0b5407-cf14-83ea-95a3-7669c68abced) | Worker reports four local cross-tab Chromium cases for the R16 candidate at `ba46551`, recorded at `bafbe52`. R17 Step 1 report at `5ce1bc9` records a Detailed week inventory fix, 479 focused checks and four local Chromium cases. | The worker revisions are separate from the Mac baseline. Import and compare their changes before carrying the passes forward to the integrated revision. |

R16 stays Partial. Isolated hosted SQL acceptance passed at `ae2e545`.
Hosted browser acceptance at `3f3a398` verified the picker, locked
exclusion and date refresh. The remaining hosted browser scenario is a
positive unlocked count followed by relock in the same combined
application and session. R17 stays Partial while the worker revisions
and remaining browser checks are reconciled.

### R17 Step 1 section layout

Section layout is locally verified. The existing reviewed workflow
reorders sections, saves Expanded, Collapsed and Hidden presentation,
and restores defaults. Controller acceptance now checks completed tasks
in all three states and confirms that resetting the draft changes
nothing until approval. All 454 focused checks passed. The earlier
fictional browser acceptance is recorded in PRIVATE_BRIEF_LAYOUT.md.
A fresh Playwright run stopped while starting the local fixture, before
browser assertions.

### R17 Step 2 saved day and week views

All 410 focused date, week, layout, storage and controller checks
passed on `979cd0d`. The fictional browser case covers calendar-week
navigation with Monday as the first weekday, reload of the saved
rolling Detailed week and Monday preference, and reload after saving
the default single-day view. The test waits for the initial date before
using it. Both Chromium cases stopped before assertions with macOS
Mach port error 1100. The native acceptance command is:

```sh
cd ~/Developer/Curated-Chaos/.local/r14-release-integration && npm run test:browser -- --grep 'saved strip and detailed week'
```

### R17 Step 5 active Brief refresh verification

The active Daily Brief refreshes after 7 a.m. New York time and after
same-account notices for confirmed saved record changes. Project saves
now signal other Brief tabs through the same notice, while retaining
the existing local project canvas refresh. Refresh waits while the tab
is hidden, a control has focus, or an editor or review is open. The
selected date remains in place during a change-triggered refresh.

All 444 focused controller, Brief and Household panel checks passed
with in-process HTTP and fictional data. Per-profile refresh settings,
background runs with the app closed, and browser acceptance for the
refresh behavior remain open.

### Integrated R17 worker checkpoints

Integrated section-layout and saved date-view verification
(`cea5360`, `f668a2b`), active-Brief refresh and profile preferences
(`b3bfb44`, `104c396`), and cross-tab project-save notices
(`2aec375`, applied as `df68e38`). The integrated code passed all
449 focused Brief, Household and controller checks, including database
storage. Active refresh and its per-profile controls are integrated.
Browser acceptance remains open. The configured fixture port was in
use, and the alternate port was rejected by the isolated fixture guard.
Background runs with the app closed remain open.

Step 4 covers more approved sources, permission-filtered Household
sections and cross-source summaries. The local worker refs reviewed for
this update did not include a Step 4 checkpoint or `5ce1bc9`.

### Latest R17 worker integration

- Step 2 local acceptance is complete. Sam reported both native Chromium
  cases passed on `f668a2b` for saved day/week views, week range and
  first weekday. Worker record: `f1a5cb5`.
- Step 3 summary preferences and Step 5 refresh choices each passed
  desktop and mobile Chromium on `4c2e01c`, as reported by Sam and
  recorded at `a88907e`. The refresh worker also recorded both browser
  passes on `7d9b277`. See [Step 3 verification](R17_STEP_3_VERIFICATION.md).
- Integrated the browser regressions, confirmed School save notices,
  and a controller regression for overlapping deferred refresh triggers.
  All 470 focused tests passed on combined code revision `e882bdc`.
  The new School-save path still needs browser verification on the
  combined revision. Closed-app scheduling, additional Step 4 source
  coverage, and the separate Step 1 worker revision remain open.

### R17 refresh and history worker integration

Integrated eight worker changes covering confirmed Project and School save
notices, refresh cause labels, selected-date preservation, wording versus
theme approvals, and the private count-snapshot service with isolated
PostgreSQL storage. All 510 focused tests passed on combined code
`eff25ee`, including snapshot storage. The history SQL remains a draft.
Application history wiring, closed-app scheduling, and enabled-account
acceptance remain open.

The worker recorded four desktop and mobile Chromium passes on
`65091f2` for manual-only refresh and confirmed Project and School notices.
The latest combined-branch refresh rerun stopped before assertions
because Chromium could not launch. The cloud Step 1 and Step 4 worker
history remains pending import into this Mac checkout.

### Mac import of the R17 Household handoff

Fetched the complete worker bundle through `f1cb386` into
`workers/household-handoff`. Imported Step 1 as `8c2d7cd`, preserving
the existing saved date-view test. The combined focused suite passed
511 checks on rerun. The first run had one failure in the scheduled
refresh controller test, which did not recur.

Step 4 is available locally and pending reconciliation. Both branches
use layout schema 7 for different payloads: the Mac branch saves
refresh preferences, and the worker branch adds source sections.
The Mac Household panel and worker controller also use different
request lifecycles. Reconcile both saved formats and retain the
Mac panel's permission and relock behavior before accepting Step 4.

### R17 Step 4 integrated source controls

The Mac integration branch reconciles the two version 7 layouts into
version 8. Reads preserve saved section order, visibility and refresh
preferences without writing back. Reviewed saves use the merged format.
Saved email, financial accounts and transactions, approvals, and
Household are available through the existing layout controls.

Household counts use the Mac panel's permission rechecks and relock
invalidation. Its optional requests leave the Private Brief usable,
and expired or invalidated counts leave the cross-source summary.
513 focused checks passed with fictional data, including both legacy
formats and suppression of a delayed count after relock. The updated
desktop and mobile browser case was discovered, but both Chromium
profiles stopped at macOS Mach port bootstrap before assertions.

### R17 snapshot routes and browser evidence

Integrated opt-in signed-in snapshot reads, explicitly approved capture,
and interrupted capture coverage. The combined layout HTTP test verifies
that Household visibility and refresh options persist together. All 517
focused checks passed with fictional data.

Worker checkpoints `b413b12` and `fb4fa7e` record four native Mac
Chromium passes each for Household and refresh respectively. The combined
checkout rerun stopped at macOS Chromium startup before assertions.
Snapshot UI, retention, closed-app scheduling and enabled-account
acceptance remain open.

The native Mac run on `a206c2c` passed all four refresh cases. Both
Household cases reached the hide step after clearing a delayed count on
relock. The hide step selected the page region with the same accessible
name as the layout dropdown. The test now targets the combobox by role.
Sam reported both native Mac Chromium cases passed on `07890bc`.
Playwright recorded a passing run with no failed tests. This closes
local Household browser acceptance for hiding the summary and clearing
counts on relock even when an earlier reply arrives late.

### R17 retention and scheduler worker intake

The retention rehearsal from `111a312` is integrated as `615854f`.
All 518 focused checks passed on the combined checkout, including
isolated PostgreSQL ownership, expiry, favorites and cleanup retry.
The two-hour duration is fictional test data. A finite retention
default, profile configuration and a cleanup runner remain open.
Apply the retention draft after the snapshot storage draft when
preparing an approved environment.

The scheduler preparation at `42a1b84` was documentation only.
The integration base is available here. Closed-app verification still
needs a scheduler entry point and a defined output for the scheduled
run. Run it with the browser stopped and verify persisted results
before opening the app. Cover opt-out, 7 a.m. Eastern across daylight
saving changes, concurrent retries and revoked access.

No snapshot UI or enabled-account acceptance checkpoint was available
in the checked worker locations during this intake.

### R17 closed-app morning eligibility on the integration base

Based on `9422fdb`, the server eligibility check accepts an explicitly
saved morning setting and returns the Eastern date once 7 a.m. arrives.
The fictional checks cover opt-out, invalid or legacy settings, both
daylight saving transitions and Eastern date rollover. All 346 focused
history, layout, scheduler eligibility and dashboard checks passed.

The blueprint specifies morning summary generation and separately
configurable historical capture. It does not specify the storage,
reader or invalidation contract for a closed-app current summary.
Decide whether the morning job persists a replaceable current summary,
which signed-in read consumes it, and when source changes, revoked
access or date rollover invalidate it. A historical write remains
bound to independently approved capture preferences. Scheduler hookup,
persistence, atomic duplicate suppression and execution-time
authorization remain open until the output and write contract are set.

### R17 combined snapshot UI, retention and morning eligibility

Integrated the snapshot UI through `ff75d1e`, retention through
`0b1e1fd`, and morning eligibility from `c0d69b8`. The combined
discovery route preserves the UI's pagination and filters expired
snapshots in PostgreSQL before paging. All 521 focused tests passed.
The desktop and mobile snapshot UI cases still need browser acceptance.
Final enabled-account acceptance remains open. Closed-app scheduling
still needs an agreed persisted output, a runner and execution checks.

### R17 closed-app scheduling checks from a0845a3

The closed-app scheduler function rechecks the saved morning preference
and current owner access inside a caller-provided owner transaction,
then delegates generation and completion to one atomic operation.
A fictional serialized adapter verified overlapping and repeated calls,
access revoked before execution, and opt-out. The existing checks cover
both daylight saving transitions. All 348 focused checks passed.

The blueprint approves morning generation and independently enabled
historical snapshots. The handoff leaves the current summary's storage,
signed-in reader and invalidation rules open. Decide whether to persist
one replaceable owner-private current summary per Eastern Brief day,
whether the existing signed-in Brief read may serve it, and which
source revisions, preference changes and access revocations must
force a fresh read or suppress it. Confirm the expiration boundary.
The transaction adapter, durable output and browser-closed persistence
check remain open. Snapshot approval and in-app refresh were unchanged.

### R17 approved morning summary implementation

The isolated worker implements a PostgreSQL store for one count-only
morning summary per owner. The owner transaction serializes overlapping
runs and commits the summary as its completion marker. The signed-in
Brief can consume the summary when an authorized freshness reader is
configured and the counts agree with the live result. Fetch latest
and automatic in-app refreshes bypass the morning summary. Historical
capture remains separately approved.

All 349 focused checks passed, including a browserless run with embedded
PostgreSQL and fictional accounts. It verified persistence across store
instances, overlapping runs, owner isolation, stale revision rejection,
midnight expiry, revoked access and replacement on the following day.
The test supplies fictional authorization and revision state. Before
activation, wire the trusted host to supply locked, current eligibility,
a revision covering contributing sources, preferences and grants, and
counts from those same authorized inputs. Apply the draft only to an
approved isolated database and verify that host through the signed-in
workflow before release acceptance.

### Integrated R17 approved policy checkpoints

Integrated the approved 90-day retention default and owner cleanup
runner from `cbb4e00`, the owner-private morning summary store and
signed-in freshness check from `2cd5540`, and the browser procedure
from `9885af3`. All 523 focused tests passed on combined code
`aa0c0e3`. The morning scheduler still needs the trusted host's
authorization and source-revision wiring. The native snapshot cases
and final enabled-account workflow remain open.

### R17–R19 worker intake

- R17: Sam reported all four enabled snapshot Chromium cases passed.
  Worker checkpoint `e0889f4` records those desktop and mobile results
  and the two earlier disabled cases. Local snapshot browser acceptance
  is complete. Trusted scheduler host wiring and final enabled-account
  acceptance remain open.
- R18: Integrated Groceries, Cleaning and Deliveries widgets through
  worker checkpoint `5d08f59`. The combined code uses the existing
  Household lock resolver and clears Home widget sources on relock.
  Two native Groceries browser cases passed on worker revision
  `3b923f5`. Cleaning and Deliveries browser acceptance remains open.
- R19: Integrated editable relative dates for event, grocery and
  routine Quick Add, approved routine categories and fictional
  dictation coverage through `4799af7`. Browser and physical microphone
  acceptance remain open.

All 544 focused checks passed on combined code `3c84a71`.

### R17 trusted morning host integration

Integrated `5dc95e6` directly on the cross-chat branch. All 545 focused
checks passed. The isolated PostgreSQL run generates the morning summary
before sign-in, reopens it through the fictional signed-in Brief and
withdraws it after source changes, opt-out or access revocation.
The remaining gate is wiring an approved runtime job and its current
account-grant reader, then running final enabled-account acceptance
against that exact revision.

### R17 combined isolated enabled-account acceptance

On the combined branch, the same fictional signed-in HTTP session
reopened the browser-closed morning summary, required explicit snapshot
capture approval, listed and reopened snapshots, hid them at the
90-day boundary, and verified idempotent PostgreSQL cleanup. Revoking
the fictional grant withdrew both history and the morning summary.
All 545 focused checks passed on rerun. The first run had one
intermittent failure in the browsed-date refresh controller test.

The local browser results and this isolated HTTP rehearsal cover the
available fixture workflows. R17 stays Partial pending an approved
runtime scheduler and account-grant adapter, and acceptance against
that runtime. No hosted deployment or access change was made.

### R17 morning job entry point

The trusted host can register `createPrivateBriefMorningJob` with its
transaction and current account-grant reader. The same job instance
provides the signed-in morning-summary reader. A job call requires
an explicit profile identifier and rechecks its grant transactionally.
The combined fictional acceptance invokes this entry point with the
browser closed. All 545 focused checks passed.

An approved runtime target, its grant adapter and job registration
remain necessary for final runtime acceptance. No job was activated
outside the isolated test.

### R17 approved isolated runtime sign-off

Application and test revision `5c3b718` passed all 12 focused snapshot
and scheduler checks using fictional accounts, embedded PostgreSQL,
and the normal signed-in HTTP preview over loopback. The isolated
runtime dispatched the job before sign-in and shared its reader with
the preview. Live grant revocation withdrew the morning output and
snapshot access. The run also verified explicit capture, reopen,
90-day expiry and repeatable cleanup. Earlier desktop and mobile
Household and snapshot results remain applicable.

R17 local and isolated acceptance is complete. Hosted activation and
verification against a deployed scheduler remain separate release work.

### R17 staging entry point

The staging entry point binds the morning job and signed-in reader to
`curated-chaos-dev-isolated`. The trusted transaction reads an explicit
per-owner staging grant. Missing and revoked grants suppress output.
The private staging grant draft follows the morning store draft.
The signed-in preview can receive the same staging instance used by
the job. All 12 scheduler and history checks passed with embedded
PostgreSQL and fictional access changes.

Hosted setup still needs a trusted PostgreSQL transaction provider
and a host that can invoke the JavaScript job at 7 a.m. Eastern, then
the hosted enabled-account check. No staging resources were modified.

The approved `curated-chaos-dev-isolated` project now has the empty
morning-summary and staging-grant tables from `f79ebb9`, applied as
`r17_isolated_morning_brief_store_and_grants`. Catalog checks verified
row-level security and denial of direct anonymous and authenticated
table access. No profiles were enrolled. Hosted execution still needs
a trusted job runtime with a PostgreSQL transaction connection and a
signed-in preview configured to use the same staging reader.

The staging Edge Function source is `supabase/functions/r17-morning-brief/index.ts`.
It binds the existing job to the approved project's server-side PostgreSQL
connection and requires a dedicated server-only job secret. The handler
accepts one explicitly selected profile and returns only job status.
The Node syntax and five isolated scheduling tests passed. Deployment,
secret provisioning, the signed-in staging reader and Cron acceptance
remain open.

Vault metadata confirmed the staging job secret exists. Deployed
`r17-morning-brief` version 1 from `9b1a7f5` to
`curated-chaos-dev-isolated`. The endpoint uses its dedicated
server-only secret for job authentication. The deployment is active.
Preflight found zero enrolled profiles and zero fictional saved morning
opt-ins. Cron and pg_net are not installed. A fictional account with an
explicit grant and saved opt-in, scheduled invocation, and signed-in
reopen and revoke verification remain open.

Hosted scheduler smoke test passed on the isolated staging project.
Installed `pg_cron` and `pg_net` via `r17_isolated_scheduler_extensions`.
A direct Vault-authenticated request returned HTTP 200 and skipped an
unenrolled UUID. A one-shot Cron job then invoked the same function,
returned the same result, and removed its schedule. No real owner was
enrolled. Final acceptance requires a fictional signed-in account,
reviewed morning opt-in, trusted staging reader and an enrolled 7 a.m.
Eastern job run with reopen and grant-revocation checks.

The confirmed fictional R17 account was enrolled with saved morning
refresh enabled. The first one-shot Cron invocation reached the Edge
Function but returned HTTP 503. The PostgreSQL insert now binds
serialized counts as text before casting to JSONB. After redeploying
version 2, the next one-shot Cron run returned HTTP 200 and completed.
Staging persisted the November 28 Eastern summary, and the temporary
job removed its schedule. Signed-in reopening and grant revocation
remain unverified on staging.

### R17 hosted staging acceptance

The one-shot hosted Cron run persisted the fictional account's morning
summary. On reader revision `de5babe` and Edge Function version 3, the
normal signed-in staging Brief reopened that summary. After the
fictional grant was revoked, a reload kept the user signed in and
showed the current Brief without the morning summary. This closes
the hosted generation, reopen and revocation acceptance checks.
The disposable Cron job removed itself. Recurring release scheduling
and production rollout remain separate.

R17 is closed in the active release checklist based on the local,
isolated, and hosted staging acceptance evidence. Final staging
catalog verification found zero active R17 Cron jobs and confirmed
the fictional account's grant remains revoked. The dated effort
audit remains historical. Recurring production scheduling belongs
to release rollout.

### R18 and R19 worker follow-up

Integrated the R18 Home Routines widget and the desktop/mobile
Groceries, Cleaning, Deliveries and Routines regression cases.
The Home worker recorded desktop and mobile passes for each workflow
through `d57e8eb`. Broader R18 library and navigation work remains open.

Integrated R19 on-device English setup, dictation error handling and
saved profile browser coverage. The R19 worker recorded 12 native
Chromium passes across `dff1424` and its selector correction `251f4a3`,
plus Sam's successful live transcription on `997f521`. All 560 focused
checks passed on combined code `507a22b`. Browser acceptance evidence
is from the worker revisions.

### Shared update reconciliation

The shared Check Curated Chaos Updates report identifies `88db9a2` as
the combined development checkpoint. Its history includes the morning
summary storage, trusted job, signed-in reader and staging closeout
`e2fbf83`. The older scheduler worker does not need to be applied again.
R17 has staging evidence. Recurring production scheduling remains part
of release rollout.

R18 remains Partial with its four Home widget workflows covered.
R19's separate development branch records completed Quick Add acceptance
at `b20a19e`. Its 12 browser passes and live transcription are recorded
against the worker revisions. The combined checklist retains Partial.
R53's device and OCR evidence supersedes the historical 0% audit entry
as a progress report. A fresh effort audit is needed for current scores.

Independent local rerun on `88db9a2`: 341 Brief scheduling, history and
dashboard controller checks passed. The previous combined 560-check
run is recorded above. No hosted jobs or releases ran for this intake.

### Integration checkpoint inventory

The central branch includes shared reconciliation `714b0e3` and the
R17–R19 changes from `88db9a2`. The combined 560-check focused suite
was rerun and passed. GitHub refs were fetched and contained no newer
R17–R19 worker checkpoint.

| Work | Evidence reconciled | Remaining |
| --- | --- | --- |
| R17 Daily Brief | Scheduler host `5dc95e6`, snapshot browser pass `e0889f4`, hosted generation, reopen and revocation closeout `e2fbf83` | Recurring production activation belongs to rollout. |
| R18 Home widgets | Groceries, Cleaning, Deliveries and Routines code and tests integrated. Native browser passes are recorded through `d57e8eb` on worker revisions. | Broader widget and navigation scope remains open. |
| R19 Quick Add | Voice and title parser files match the worker integration. Native browser and physical transcription evidence is recorded at `b20a19e` and `997f521`. | Worker acceptance is complete. Browser evidence on the central revision is still pending. |
| R53 School guide OCR | Earlier chat reported strict Mac OCR and physical iPhone capture. | Exact OCR checkpoints were unavailable in the checked repository objects and GitHub refs. Keep the evidence as reported until the commits can be compared. |

The active release checklist controls current status. Its dated
percentage audit remains a historical estimate.

### R01 clean Mac verification

A clean clone with locked offline dependencies ran the offline gate on
`53c866b`. One encrypted restore test used a legacy layout fixture
with new source sections. Correcting the fixture in `f8d801a` preserved
the coverage for legacy restore and current normalization. A clean
rerun passed all 3,705 tests, privacy, staged and unstaged whitespace,
and launcher syntax. No tests were skipped or cancelled.

Playwright discovered 278 cases. Desktop and mobile smoke attempts
stopped at Chromium startup with macOS permission error 1100 before
assertions. The three hosted workflow jobs remain configured. The
available GitHub Actions allowance was not accessible, so no hosted
run or publication was triggered. R01 remains Partial.

### R01 Mac Chromium follow-up

The run on `f8d801a` recorded 27 failed browser cases. The existing offline
acceptance still applies to that revision. Two Work widget tests now create
projects in Work explicitly. The project editor test permits the initial
overview request and still rejects other project requests at page entry.
The local assistant runner again failed before launching Chromium with macOS
Mach port permission error 1100. The fixture corrections need a Mac rerun.
Remaining reports cover Calendar, project task detail, Curation, widget email,
priority, keyboard focus, appearance and budget. Hosted allowance remains
unverified. R01 remains Partial.

The next Mac Chromium run from the integration checkout reported 253 passed,
21 failed and 4 skipped. The six project cases addressed by the preceding
checkpoint cleared. The new test changes target native dropdowns by their
accessible roles and wait for the search input to become enabled before the
keyboard shortcut. Failed scenarios preserve their visible state for Playwright
diagnostics. The fixture server still resets fictional state before each test.
Syntax, whitespace and discovery of all 278 cases passed. Chromium execution of
these changes still needs a Mac rerun. Calendar, project task-detail expiry and
email widget drafting remain open alongside the rerun and hosted allowance.

The Mac retry on `3609746` passed 14 of the 21 previously failing cases.
For the seven remaining cases, Calendar now waits for the invalid response
alert before retrying, the project expiry test introduces browser clock control
after loading project fixtures, the saved email test supplies fictional
metadata through the saved-copy response, and Priority Tasks selects the row
created by the test. Syntax, whitespace and discovery of the seven retries
passed. Mac Chromium verification is pending.

The Mac retry on `114eca4` cleared five of seven remaining cases. Desktop
Calendar favorites and mobile project task-detail expiry still failed. The
next checkpoint uses a one-shot invalid Calendar response and names both
stages of the handoff in Playwright. The expiry test uses a short real
deadline for the fictional read response, keeping the browser and fixture
server on the same clock. Syntax, whitespace and discovery of both retry
cases passed. Mac results are pending.

The Mac retry on `82e77f4` cleared project task-detail expiry. Desktop
Calendar remained open because the day drawer intercepted mouse clicks on
the Favorites controls behind it. The test now uses keyboard activation to
reopen the favorite while keeping the selected day drawer open for the
handoff. Syntax and whitespace passed. Mac Chromium confirmation is pending.

The user reported the desktop Calendar retry passed on `6583618`. Each
previously failing default browser case now has a passing Mac retry across
the integration checkpoints. A full run on the combined revision, the four
enabled Brief history cases on that revision, and hosted CI allowance remain
unverified. R01 remains Partial.

The user reported all four enabled Brief history cases passed after the
desktop Calendar retry. Full default browser acceptance on the combined
revision and hosted CI allowance remain open.

The supplied full default Mac Chromium log reports 274 passed, four expected
Brief history skips and zero failures in five minutes. The four opt-in cases
passed separately. The full-run transcript does not include a Git hash. Hosted
Actions allowance remains unverified, and no hosted run was triggered.

On November 29, the repository owner's GitHub Free billing overview showed
100% of included Actions compute used and $0 billable Actions usage. GitHub
showed the allowance resetting in two days. Hosted verification remains
pending the reset. No workflow was triggered.

### Worker pull for R17 and R20–R25

GitHub fetch had no new tracked branch updates. The local release integration
supplied R17 day/week desktop and mobile browser evidence (`f1a5cb5`, tested
worker revision `f668a2b`). Integrated the following worker code and tests
into the central branch:

| Item | Worker checkpoints | Integrated change |
| --- | --- | --- |
| R20 | `d0cb371`, `da57243` | Section color inheritance and source colors in Favorites widgets |
| R21 | `814726d`, `3057352` | Selected-day Calendar source provenance and browser coverage |
| R23 | `30b02f8` | Incomplete Google Calendar window classification |
| R24 | `b3ca013`, `7555b46` | Reviewed subject categories on selected-email task drafts |
| R25 | `887cf49`, `e435a02` | Withdrawal handling for brokerage and Chase consent |

All 85 focused tests passed on the combined checkout. R22 and R53 had no
new checkpoint in the checked GitHub refs or local worker locations.

### R25 combined local lifecycle checks

The isolated R25 branch applies worker commits `544e048`, `04b2dd4`
and `bc2884e` over integration base `15648a2`. Application revision
`df2d476` passed all 71 focused Chase, brokerage, Plaid, and provider
import tests with fictional data. The checks cover grant changes between
reads, reviewed import provenance, and retirement of stale brokerage choices.

R25 remains Partial. Final institution-specific acceptance requires an
approved provider target that can exercise reconnect, refresh, conflicts,
and revocation on disposable connections. The local tests use an injected
provider. No provider credentials or real financial records were used.

### Follow-up worker integration

- R20 integrated `93fe975` and `aa139d9` for colors on linked project task reports and management.
- R21 recorded the worker's Date schedule Chromium passes (`7394958`) and integrated `667ac9d`, `b5c3f35` and the acceptance bundle at `ef63c83`.
- R23 integrated `339a4ff`, `3e65622` and `2086904` for grant rechecks, reconnect and reimport coverage.
- R24 integrated `5dcef5a` and `f2b88bf` for pasted email drafts and browser coverage.
- R25 fast-forwarded through the combined lifecycle checkpoint `a251a36`.

All 448 focused tests passed on the combined code. Newly integrated browser
cases were discovered and await execution on this revision. No new R22 or
R53 checkpoint was found in the checked sources.

The next pull integrated saved colors for academic task reports (`5cad4be`)
and the corrected R24 pasted-excerpt draft assertion (`bcb91fd`). The worker
recorded desktop and mobile Mac Chromium passes in `3c41707`. All 31
focused tests passed on the combined checkout, and Playwright discovered both
R24 cases. GitHub returned no new refs. No new R22 or R53 checkpoint was
found in the checked local worker locations or bundles.

### Shared R21 chat reconciliation

The shared Complete R21 Status chat reported `cac3667`. The local bundle
also contained its follow-ups `e499cdc` and `48aa2e5`. Integrated all three.
Calendar filters distinguish saved Google and Mac provenance and preserve
the broad Saved calendar shortcuts. Identical schedule actions have distinct
accessible labels. The shared controller and pasted email bindings were
both retained when resolving the import conflict.

The combined focused suite passed 399 of 399 on rerun. Its first run had
one Daily Brief refresh-notice failure. The worker's browser run was blocked
before test execution. R21 remains Partial for provider-store reads,
destination selection, authorized external sync and deduplication, Household
grant filtering, and browser and physical-device acceptance.

### Worker pull after shared Calendar integration

- R20 integrated reviewed School colors and their overview/widget display from `00f5666` and `cd8be97`.
- R21 integrated preservation of stored Calendar source and category from `9e57c25`.
- R25 integrated the disposable Chase Sandbox revocation verifier from `a5939fc`.

All 387 focused tests passed on the combined checkout. The live Chase Sandbox
verifier was not run. No newer R22, R23, R24 or R53 checkpoint was found in
the checked sources.

Integrated R20 School search and Favorites color display (`4cf3078`) and
the R25 Plaid Sandbox CLI entry-point fix for symlinked paths (`8621ff6`).
The prior no-output command is not evidence of live Sandbox verification.
All 44 focused tests passed. GitHub and the other checked workers had no
new checkpoints in this pull.

### Worker pull after the Sandbox CLI fix

Integrated automation preview color inheritance (`5428484`), signed-in
Calendar filter coverage (`67accb6`), Gmail reveal and revocation handling
(`3f8f928`, `9ff09dc`), and Chase selected-account repeat-read verification
(`c1b5279`). All 36 focused tests passed on the combined checkout.

The R25 worker reported successful fictional Plaid Sandbox revocation
(`9f9952d`) and selected-account repeat reads (`1bff8e0`). Both runs
removed their temporary Items. No live bank was connected or database written.

### Worker pull after R25 selected-account acceptance

Integrated R20 colors in academic Calendar, record details and Favorites
(`c53bef7` through `145bab8`), R21 event provenance and schedule focus
(`b3308cb` through `6a77062`), R24 reviewed delivery and appointment drafts
(`c7de954` through `21eb585`), and R25 Sandbox reconnect, account selection
conflict and brokerage revocation verification (`31fad30` through `86f0267`).
Recorded worker Chromium evidence for R21 and R24 and the successful fictional
Plaid Sandbox runs for R25. The combined checkout passed 390 focused tests and
discovered 284 browser cases. Combined browser execution remains pending.

### Worker pull after the completion audit

Integrated R20 colors for applications, career goals, and shared programs and projects (`dad0429`, `9205046`), R21 Date Schedule focus restoration (`ceb9a9b`, `e190161`), and R24 reviewed bill drafts from pasted email (`e13b118`, `2521503`). Recorded both R24 worker Chromium passes (`3efed36`) and the R23 worker's 199 passing fictional regression tests (`9af9b77`). The integrated checkout passed 390 focused tests and Playwright discovered 286 browser cases. No newer R22, R25, or R53 checkpoint surfaced in the checked sources.

Integrated R24 receipt-to-expense drafts (`153fd96`) and recorded the two
worker Chromium passes (`75e9f45`). Imported the R25 Hosted Link
reauthorization bundle, including its restricted request and current
owner-grant checks (`383c9ef`, `a6f3333`). The combined focused run passed
355 tests, and Playwright discovered 288 cases. Combined browser execution
and live Hosted Link acceptance remain pending.

### R22, R24 and R25 worker integration

Integrated R22 through `4841996`, including the live acceptance guide.
Preserved the existing Calendar reconnect regression and session checks
alongside the worker's pause-history checks. Integrated R24 Job application
drafts and worker Chromium evidence through `4364ce0`, and R25 Sandbox
brokerage reauthorization through `ad12a56`.

The combined focused rerun passed all 450 tests after resolving a duplicate
test import. The first run also hit the intermittent Daily Brief refresh
test. Playwright discovered 290 cases in the tracked browser specs. The
combined Chromium run and live provider acceptance remain pending.

### R25 brokerage privacy and disconnect verification

The latest accessible R25 worker checkpoint is `ad12a56`, integrated in
`1b057c5`. The brokerage revocation verifier is unchanged from the recorded
fictional Sandbox acceptance at `bdb078b` (`86f0267` evidence). Reused its
investment read, denial after revocation, and disposable Item cleanup.

The local regression reveals and hides brokerage amounts, then simulates a
disconnected account response while amounts are visible. Reopening clears
account choices and holdings, and a stale read action sends no request.
All 34 focused local tests passed with mocked or in-process fixtures.
Live Hosted Link reauthorization remains unverified.

R25 now has a signed-in Finance regression through the browser panel, app
routes, and linked brokerage service with mocked Plaid responses. It verifies
that reconnect uses the existing Item, an unrelated session cannot finish
the attempt, the old account choice is retired, and holdings require a
fresh selection. No provider requests were sent. All 35 focused tests
passed. Prior fictional Sandbox revocation and cleanup evidence still applies.
End-to-end Plaid Sandbox Hosted Link completion and Chase UI remain open.

R25 Hosted Link completion now rechecks the owner session and original
grant after an unfinished provider response as well. A mocked Chase
response that arrives after disconnect is rejected instead of leaving the
UI waiting for authorization. All 59 focused fictional brokerage, Chase,
privacy and Sandbox verifier tests passed. Chase reconnect UI and real
Sandbox Hosted Link completion remain open.

The Finance-wide concealment control now clears the brokerage amount
reveal state. Resuming Finance preserves the current holdings selection
while keeping amounts hidden until explicitly revealed again. The mocked
brokerage regression covers this transition and subsequent disconnect.
All 380 focused tests passed on rerun. The first run reproduced the
previously recorded intermittent Daily Brief refresh assertion.

The intermittent Daily Brief refresh assertion came from a test fixture
that used a static expiry preceding its simulated clock. The response now
sets expiry relative to that clock. The combined controller and R25
regression run passed all 380 tests on the first run after the correction.

The clean integration checkout at `ebc288f` passed all 3,743 offline
tests, repository privacy, whitespace and launcher syntax. An independent
content scan also passed. The initial run exposed duplicate imports and
a missing Calendar source-filter import in the dashboard module. The fix
restored direct module loading and all nine Calendar Pause focus tests.
No provider requests were needed for this verification.

### R19–R24 worker reconciliation

Integrated Quick Add settings forwarding over private HTTPS (`302dc13`)
and recorded its physical iPhone Safari pass. Integrated Routine color
projection and browser coverage (`95af037` through `9889c1c`). Integrated
R22 saved-source isolation and Google revocation/reconnect controls from
the unified worker through `fdb467e`. Recorded R23 isolated original-event
and native Swift transfer passes (`b195c15`), and integrated the encrypted
local Gmail lifecycle test (`3e4812e`). The combined checkout passed 492
focused tests in two runs. Browser execution on the combined revision and
live provider lifecycle acceptance remain open. No new R25 worker commit
surfaced in the checked checkout.

Integrated R24 bill and receipt cancellation, interrupted approval and
Gmail text-preview session lifecycle changes through `d98255d`. Kept the
unified R22 server-side authorization-loss and session checks where
patches overlapped. The R24 worker recorded six passing Chromium bill
cases at `c21087f`. The integration checkout passed all 402 focused
tests. Combined browser execution is pending. The R22 worker reported
98 local Google and development authentication passes at `8829b69`;
hosted OAuth verification still needs the approved HTTPS target and
registered callback.

Integrated R24 receipt cancellation and interrupted-save regression coverage
from `74ba424` and `5df96db`. All 39 focused bill, budget and saved-email
tests passed. Playwright discovered eight bill and receipt cases across
desktop and mobile Chromium. The combined run stopped at Chromium startup
with macOS Mach port permission error 1100, before any assertions.

R24 worker evidence commit `2a17974` records desktop and mobile Chromium
passes on `5df96db`: canceling a reviewed receipt left zero expenses,
and a fresh approval saved exactly one. All 16 budget workflow tests
passed on the integration checkout. Combined browser verification
remains separate.

Integrated the R21 worker's selected-event provenance follow-up (`323d5da`).
The original event reader displays the verified source and category,
while the new-event copy draft remains independent. Kept the existing
Calendar import correction when resolving the overlapping patch.
All 367 focused Calendar and controller tests passed.

R22 worker checkpoint `437e32d` records the approved isolated Calendar
grant removal and reconnect through the local gateway with import writes
disabled. The old preview cleared when the provider returned unavailable.
Fresh consent required explicit source and dates and produced a new two-item
preview. No source items were saved. The run did not verify live typed
reauthorization, pending-review invalidation, Gmail reconnect or hosted OAuth.
All 100 focused Google and provider regression tests passed on integration.

### R24 combined browser verification

The integrated candidate at `aaa42e4` passed all 16 R24 browser cases
in desktop and mobile Chromium, using fictional fixtures and individual
workflow batches. Coverage included reviewed task, Home delivery, Calendar
appointment, bill, receipt expense and job application drafts, plus bill
cancellation and interrupted saves before and after commit. The focused
budget and bill workflow suites passed 21 checks on the same revision.

The same R24 candidate passed 55 focused Gmail and saved-mail checks,
covering the adapter, one-message preview, reviewed import guards, saved
metadata, and fictional refresh and revocation. R24 remains Partial for
remaining opted-in workflows, supported import and forwarding, and
acceptance beyond the fictional lifecycle tests.

Four adjacent saved-email browser checks also passed on `aaa42e4` in
desktop and mobile Chromium. The selected-date Daily Brief link opened
saved mail and cleared it when hidden. The email widget waited for an
explicit saved-copy read and reused the original task draft workflow.

R24 can load a user-selected UTF-8 plain-text excerpt file into the existing
review form. File contents stay in the current page until the user prepares
a draft and follows its existing approval flow. Desktop and mobile Chromium
both verified that an unsupported file preserves the typed excerpt, a valid
file fills the field, and loading a file or preparing a draft does not read
Gmail or save a task. Forwarding and broader import remain open.

The R24 file picker now waits for a pending local read before preparing a
draft and keeps edits typed during the read. The delayed-read case passed
in desktop and mobile Chromium. The dashboard and saved-mail suites
passed 349 checks.

### November 29 reconciled scorecard

Weighted estimates are **42.03% built** and **29.67% release-ready** across the original 399 weight points. Eight rows were rescored from local checkpoint evidence. The remaining 47 carry forward from November 27. Candidate acceptance applies to the tested revisions.

| ID | Built | Release-ready | New evidence |
| --- | ---: | ---: | --- |
| R01 | 100% | 100% |  |
| R02 | 85% | 65% |  |
| R03 | 85% | 85% |  |
| R04 | 75% | 55% |  |
| R05 | 100% | 80% |  |
| R06 | 100% | 75% |  |
| R07 | 100% | 80% |  |
| R08 | 100% | 80% |  |
| R09 | 100% | 80% |  |
| R10 | 100% | 75% |  |
| R11 | 100% | 80% |  |
| R12 | 85% | 75% |  |
| R13 | 100% | 100% | Owner-approved candidate 729466f completed acceptance. |
| R14 | 45% | 30% |  |
| R15 | 90% | 45% |  |
| R16 | 45% | 30% |  |
| R17 | 60% | 40% |  |
| R18 | 30% | 20% |  |
| R19 | 100% | 80% | Development acceptance complete at b20a19e. Release-target acceptance remains open. |
| R20 | 25% | 10% |  |
| R21 | 70% | 50% | Focus regressions passed at e190161. Chromium on that revision was blocked before execution. |
| R22 | 55% | 35% | Combined saved-item and grant lifecycle passed locally at fdb467e. Live revocation and hosted OAuth remain open. |
| R23 | 40% | 25% | Native transfer passed at b195c15. Provider-dependent verification remains open. |
| R24 | 50% | 35% | Bill and receipt Chromium passes and encrypted-store Gmail lifecycle checks are recorded. Combined browser rerun, live Gmail and forwarding remain open. |
| R25 | 45% | 25% | Sandbox revocation and reconnect detection passed. Finance reauthorization is wired at ad12a56. End-to-end Hosted Link and Chase UI remain open. |
| R26 | 15% | 10% |  |
| R27 | 60% | 40% |  |
| R28 | 10% | 5% |  |
| R29 | 20% | 10% |  |
| R30 | 25% | 10% |  |
| R31 | 20% | 10% |  |
| R32 | 20% | 10% |  |
| R33 | 20% | 10% |  |
| R34 | 5% | 0% |  |
| R35 | 60% | 50% | Physical iPhone two-column width passed. Release-backed acceptance remains open. |
| R36 | 25% | 10% |  |
| R37 | 5% | 0% |  |
| R38 | 25% | 10% |  |
| R39 | 5% | 0% |  |
| R40 | 50% | 40% |  |
| R41 | 35% | 20% |  |
| R42 | 5% | 0% |  |
| R43 | 0% | 0% |  |
| R44 | 45% | 30% |  |
| R45 | 35% | 20% |  |
| R46 | 0% | 0% |  |
| R47 | 20% | 10% |  |
| R48 | 15% | 10% |  |
| R49 | 30% | 20% |  |
| R50 | 50% | 30% |  |
| R51 | 35% | 20% |  |
| R52 | 10% | 0% |  |
| R53 | 100% | 80% |  |
| R54 | 5% | 0% |  |
| R55 | 5% | 0% |  |

### Disposable Gmail reconnect follow-up

R24 checkpoints `2e63719` and `d4dc3a9` record reconnect-required on the old grant and two successful explicit read-only Inbox previews after fresh consent on the isolated local gateway. The gateway checkout was at `4841996` at the follow-up. No import or deliberate Gmail revocation ran. This verifies the local provider environment. Hosted OAuth and deliberate Gmail revocation remain open.

### Google reconnect classification on the combined candidate

Integrated `ca0f066`. A structured Google OAuth rejection now takes
precedence over the outer transport error code. All 69 focused Google
handler, source preview and UI lifecycle tests passed. The combined
Calendar and local email excerpt Chromium run stopped before launch
because its fictional fixture could not start.

The full handler-mode suite on application revision `9981edf` passed
3,751 of 3,754 tests. All three failures stopped at loopback binding
with EPERM. They cover the shared-host cookie jar and two native HTTPS
flows. Repository privacy path checks and staged whitespace checks passed.

### R24 excerpt file approval

Integrated the browser coverage from `94036f4`. The worker recorded
desktop and mobile Chromium passes on application base `a32b9d9`.
Loading and reviewing the fictional file made no Gmail request or
save. Approval saved exactly one task, and one copy appeared in Tasks.
The combined branch still needs its own native browser run.

The R24 worker compared the live Gmail gateway at `4841996` against
the R24 candidate at `ef7989f`. The Gmail reader, source preview
adapter, encrypted connection store and connection flow matched.
The gateway handler and one-message launcher differed. The live
reconnect evidence applies to the shared code. The R24-specific
routes and deliberate Gmail revocation remain open.

### Integrated Calendar revocation evidence and brokerage privacy retest

R22 worker checkpoint `cbe7d24`, summarized in `3e2c4c8`, records
that revoking the disposable Google grant during a Calendar review
cleared the preview and review controls. Import writes were disabled.
Fresh consent and source selection restored the fictional preview.
Hosted OAuth and the combined Gmail launcher remain open.

On `c01b057`, all 360 focused fictional brokerage, Plaid, Chase and
dashboard checks passed. Signed-in Finance hid amounts on reopen,
handled a disconnected source, and offered reauthorization for the
existing brokerage connection only when the provider required reconnect.
The earlier disposable Sandbox revocation and Item cleanup evidence
carries forward. End-to-end Sandbox Hosted Link acceptance and Chase
reconnect UI remain open.

### R24 local plain-text email exports

Integrated `08cdd48` and `efa343d`. The local review form now accepts
small UTF-8 plain-text .eml exports alongside .txt excerpts. It rejects
HTML, multipart messages, attachments and unsupported transfer encodings.
The existing approval flow still controls saving. All 350 focused
saved-mail and dashboard tests passed. Native browser verification of
the updated export cases remains open on this branch.

The worker recorded a full 3,754-test pass on `f0d9e63`, before the
email export change. The Gmail run in `d890939` verified transport
recovery but included non-fictional mailbox metadata. The preview was
cleared without reviewing or saving an item. Fictional-only acceptance
still needs an isolated mailbox or source window containing only test data.

Worker checkpoint `29650ba` records a complete offline pass of 3,755
tests and desktop and mobile Chromium passes for local file approval
and exactly one save on `efa343d`. A recursive Git tree comparison
verified that `18e726c` differs from that tested candidate only in
three documentation files. This closes the local export browser gate.

### R22 Gmail consent and hosted deferral

Worker checkpoints `7bdb71c` and `40c2778` record fresh Gmail consent,
an explicit source selection and a four-item read-only preview with
zero saves. Hosted OAuth is deferred by the owner. Fictional-only
Gmail acceptance and the combined R24 launcher check remain open.
See [R22 acceptance](R22_ACCEPTANCE.md).

### November 30 R01–R15 acceptance reconciliation

All 306 focused handler and local checks passed on the development
baseline. These cover household policies and session guards, common
projects, hierarchy and templates, database recovery and retention,
workspace search and saved searches.

R05–R11 have recorded feature completion. R12 is complete on confirmed
revision `fb076b5`, including both hosted drift rejections. R15 is
complete on approved revision `8f15e65`. Both revisions are ancestors
of this branch. R13 is complete on approved candidate `729466f`; the
closure is preserved locally on `codex/r13-approved-reference` at
`854f85f`. A trial merge identified 19 conflicting files across
controllers, read routes, HTTPS transport, tests and documentation.
Combined acceptance requires reconciling those changes and rerunning
the affected workflows.

R01 has a complete Mac offline and default browser record on earlier
verified revisions. Hosted verification remains pending the recorded
free Actions allowance reset. R02 needs final release-candidate HTTPS
and durable session/recovery acceptance, including physical iPad.
R03 needs the full release restore drill. R04 needs the permission
matrix on the release target. R14 has local acceptance and an approved
isolated target. The School prerequisite repair and hosted rehearsal
still require a verified backup and recovery path on that target.

### R24 acceptance on development checkpoint 8924b37

On `8924b37`, 387 focused dashboard, saved-mail, Gmail preview/adapter,
source refresh and reviewed import checks passed. Eleven fictional
workflow batches passed on both desktop and mobile Chromium (22 cases).
They cover reviewed task, delivery, appointment, bill, receipt and
application drafts, bill cancellation and interruption before and after
commit, local email-file validation and approval, selected-date saved
email, and the explicit saved-copy widget read. Chromium used temporary
single-process launch settings and output paths. These are Mac Chromium
results and provide no physical-device or hosted evidence.

R24 remains Partial. Exact-candidate live acceptance requires an isolated
Gmail Inbox window with only fictional test messages and the approved
one-message launcher selection. Deliberate revocation still needs a
Gmail-only disposable grant so it does not affect Calendar. Inbound
forwarding needs a zero-cost approved service and destination before
implementation can be validated. Hosted OAuth is independently deferred.

The R24 private one-message preview also passed two browser checks on
application candidate `8924b37`. The real preview server listened on
loopback port 5306 with fictional authorization and one fictional
message. Desktop and mobile Chromium rejected a reused launch URL,
kept the body hidden until explicit reveal, hid it on request, and
cleared the preview when access was refused at the next reveal. Both
temporary listeners shut down. This verifies the local preview server
and UI. Provider selection, credential-backed launcher startup, and
same-grant revocation still require the approved fictional Gmail setup.

R24 launcher preflight on `8924b37` found a second prerequisite for
fictional-only credential-backed acceptance. The existing launcher
accepts exactly nine original Google Inbox snapshots and fixes the
Google OAuth client project to the original development project.
The original approval covers one message from that set. A newly
authorized account with one fictional message cannot satisfy the
current launcher's selection rule. To proceed, specify the isolated
test account and approve a separate one-message launch scope tied to
its exact fictional saved snapshot and approved OAuth client project.
The local real-listener browser evidence remains valid for the
preview server and UI. Keep the original launcher scope intact.

The full offline gate passed on `d40672c`: 3,755 of 3,755 tests,
zero failures or skips, with repository privacy, whitespace and
launcher validation passing. The change from application candidate
`8924b37` to that run is documentation only.

### R14 isolated recovery evidence

Worker `d2e50da` verified a fictional full-database snapshot restore
on `f5818ef` in a fresh embedded engine, preserving data, RLS, grants,
triggers, functions and uniqueness protections. The native rerun
stopped at shared-memory initialization. Earlier native results remain
recorded. A read-only hosted preflight still found the School prerequisite
unready. The hosted rehearsal requires secure export access or a restorable
archive for the approved isolated target and a compatible clean restore
destination, or verified managed restore evidence. No hosted mutation ran.

### R13 integration on the November 30 worker base

The R13 integration branch starts at `7bb0de1` and merges the acceptance
reference `854f85f`. See `docs/R13_SEARCH_LOCK_HANDOFF.md` for focused
results, Chromium availability, and outstanding native/device scenarios.

### R14 private-project acceptance

Candidate `f5818ef` passed acceptance for the approved private-project
scope. Both signed-in accounts passed project and template privacy.
Manual and School task linking, unlinking, relinking, and stale-request
rejection passed. The browser QA records were retired and verified
inactive. After committing two fictional task links, the hosted recovery
drill restored and matched all 209 baseline records and verified zero
retained memberships. The in-app refresh issue was recorded separately.
No deployment was performed.

### Reconciled release acceptance

- R01 owner sign-off applies to application revision `1c8c779`, including
  the approved self-hosted Mac Calendar substitution for that revision.
  The combined local evidence is 3,795 offline checks on `ca3821b` and
  304 Chromium passes with four expected opt-in skips on code-identical
  `47618d6`. The pinned hosted sign-off does not extend to newer SHAs.
- R02 private HTTPS acceptance is complete on `e9c4478`, including the
  physical iPhone and iPad Safari checks. The native Mac HTTPS check
  also passed on combined application commit `618dd29`. See below.
- R03 passed the fictional hosted restore rehearsal at `b4491db`.
  The database, private Storage bytes and decryption, and fresh managed
  Auth were verified. Historical Auth state was excluded.
- R04 passed isolated release acceptance at `7f486f2`. The 223 combined
  route and policy checks passed, as did the hosted rollback matrix and
  the combined signed-in handler with real hosted Auth. Cleanup was
  verified. This supersedes the earlier 172-check partial handoff.
- R13 integration on `codex/nov30-r13-combined` merged at `7ea2609` and
  passed 16 targeted desktop/mobile Chromium cases. Focused HTTP and
  SQL checks and the later combined native offline gate also passed.
  The original integration worktree showed no unmerged entries at
  checkpoint `618dd29`. The earlier conflict count is historical.
- R14 remains complete for the approved private-project scope on
  `f5818ef`. PR #23 recorded the scope and hosted recovery evidence.

The accepted results apply to the revisions and environments listed
above. No final hosted acceptance is claimed for the latest combined
checkpoint.

### R02 combined Mac HTTPS acceptance

Combined commit `618dd29d76c4ab9594c40e8a5f5d28d2454e2d1a` passed
67 focused native Mac tests. Live private HTTPS sign-in succeeded, and
Sam confirmed the same browser session survived reload and server
restart. Sign-out rejected the previous session. The live recovery
check verified a successful new sign-in, rejection of the old password
and session, rejection of recovery-flow reuse, and the 48-hour
protection. Chromium launch was unavailable in that automated run.
Physical iPhone and iPad Safari results apply to `e9c4478`.
Final hosted verification of the combined commit remains open.
