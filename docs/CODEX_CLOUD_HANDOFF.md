# Curated Chaos development handoff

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

### R13 recent original record views

At `57f6846`, opted-in viewing history could reopen eligible original
tasks and notes in the same signed-in tab through a fresh protected read.
Only timestamps persist across reloads. The focused suite passed 455
tests. Mac Terminal reported two passing Chromium cases, one per profile,
for reopening an original note and hiding the view after a refused read.

### R13 search and open authorization verification

At `0644de3` plus the focused regression, 173 fictional checks passed,
including the private HTTP routes and embedded Household RLS tests.
The regression obtains a private search result, then changes its owner,
moves its scope to Household, or marks it deleted. In every case the
issued selection refuses to open the changed record and a fresh search
returns neither its title nor a handle.

The current profile boundary is the authenticated owner. The Household
Hub draft supplies active membership and grant-filtered totals. The
general search and original readers are still owner-private, and the
application has no authoritative general app/section lock state to
check for Household results. Finance concealment is not a general lock
authority. Household search, profile selection beyond the signed-in
owner, and end-to-end general lock verification remain open. No hosted
schema or data was used.

Durable session reads now compare the verified owner again after the
read completes. If a pending search or selected-record read spans a
durable identity replacement, its previous-owner response is discarded.
All 157 focused durable-session, private HTTP and Household policy
checks passed with fictional data. No hosted changes ran.
### R13 broader interpreted query coverage

From device-history checkpoint `6085aeb`, interpreted search now accepts
explicit trailing area, task priority, and task status filters together
with existing title and date phrases. For example, `tasks about payroll
in Work with high priority with status open` previews all four filters.
Duplicate or unsupported filters are rejected, and quoted titles stay
literal. The parser uses the existing scope flags and protected search
endpoint. The fictional HTTP check confirmed one matching original, no
record writes, and denial when priority scope was disabled.

All 208 focused local search checks passed. The desktop and mobile
Chromium retest stopped at launch because macOS denied Mach port
registration. Native verification remains pending:

```zsh
cd ~/Developer/Curated-Chaos/.local/r13-query-coverage &&
npm run test:browser -- --grep 'interpreted title search previews explicit filters'
```

R13 stays Partial. Broader categories, profiles, Household scopes, and
additional record types remain outside this bounded grammar change.

Sam reported both focused desktop and mobile Chromium cases passed in
Mac Terminal on `a7d59e5`. Playwright's saved run status confirms pass
with no failed tests. Browser verification is complete for the expanded
interpreted query grammar, alongside 208 passing local search checks.

### R13 task category interpretation

Combined the native-verified task category filters from `cc8552d` with
the interpreted area, priority and status work from `1be8f81`.
Interpreted search now recognizes routines, groceries, cleaning tasks
and deliveries. The preview uses the same category labels and submits
the same existing protected filters after explicit confirmation.
Home-specific categories bind to Home and reject conflicting areas.
All 344 focused fictional search and session HTTP checks passed.
The new interpreted category combinations have no native browser result.

Profile and Household filters remain pending. The current search route
and selected-record actions are private-owner scoped. Household browsing
requires a separate authorized inventory and original-record opening
path that validates active membership, record grants and lock state
at both search and open. Caller-supplied profile or Household scope
continues to be refused by the existing route. Additional approved
record types still need their verified original readers and lock-safe
routing. R13 remains Partial.

Added a fictional browser case covering all four category previews and
their confirmed request/response filters. Playwright reached both
Chromium launches, but macOS denied Mach port registration (1100)
before either test body ran. The independent parser, search and
session HTTP rerun passed 177/177. Native acceptance remains pending:

```zsh
cd ~/Developer/Curated-Chaos/.local/r13-search-filters && npm run test:browser -- --grep 'interpreted task categories preview'
```

Sam reported both native Chromium projects passed the interpreted task
categories case on `a9099e9e35ddda176828f98412d1407e40b69c73`. The clean
checkout's Playwright last-run record shows passed status and no failed
test IDs. Desktop and mobile Chromium coverage is complete for the four
interpreted category filters on this checkpoint.

### R13 integrated release candidate

Integration commit `0f88274f8e591d4e5865e0c9a2165fd118e4f336` combines the
protected search and current-owner checks from `48b6ca2`, the
interpreted category and query checkpoints through `7a0aeed`, and
device-local search history and Recently Viewed through `0644de3`.
The earlier owner-confirmed `fb076b56bd63be91d42dfaaeb11f82a704a75acb`
is the R12 acceptance revision and an ancestor of this candidate.
Release confirmation is pending for candidate
`3ef560e50176e2f636c2e67f1349eef89a50a28f`. Its only change after the
integration commit is a deterministic clock in the School expiry test.

On the integrated candidate, 386 focused local tests passed and the
repository privacy check passed. The full suite passed 3,649/3,649 on
the revised candidate after the first run exposed a wall-clock race in
the School expiry test. Twelve browser cases were selected
across desktop and mobile Chromium for School shortcuts, interpreted
search, category search, search history and reopening an original from
Recently Viewed. macOS denied Mach port registration (1100) before any
test body ran. The prior native passes apply to the individual source
checkpoints. For the integrated rerun:

```sh
cd ~/Developer/Curated-Chaos/.local/r13-release-integration && npm run test:browser -- --grep 'interpreted title search|interpreted task categories|category search opens|device activity opts|device viewing activity|universal School title search'
```

R13 stays Partial. Authorized Household and profile search, general
lock enforcement, and remaining record-type coverage still need
acceptance. The release branch and hosted systems were untouched.

Sam reported 12 native Chromium passes for integrated candidate
`3ef560e50176e2f636c2e67f1349eef89a50a28f`. The Mac checkout's saved
Playwright status is passed with no failed IDs. This closes that
candidate's integrated browser rerun. Release confirmation is separate.

### R13 protected career search

The development checkout adds title search for private Work career goals
and job applications. The search reads the minimum project summary plus
career kind. Opening uses an expiring selection and rechecks the original
project identity, owner, visibility, deletion, version and career kind.
The 560 focused tests passed, including signed-in cases for both kinds,
results without private career details and refusal of earlier selections
after access or eligibility changes. This verifies the existing private
permissions. General app and section lock state has no authoritative
source on this checkout, so locked-record verification remains open.

### R13 profile and Household search database draft

The isolated draft provides an authenticated active-profile scope and an
explicit Household scope for fictional tasks, notes and events. Search
and exact original resolution share the same current SQL predicate:
active session, own private record or current Household membership and
RLS read grant, current section unlock for that profile/session, and an
undeleted record. Missing and expired unlocks return no metadata.
Authenticated clients cannot create their own unlock grants. The inverse
removes only the draft objects. All seven focused embedded database checks
passed, including revocation between search and open.

This checkpoint is database-only. The production-bound work still needs
the trusted app/section lock runtime to issue and revoke grants, a server
adapter that exchanges internal record IDs for opaque scoped handles,
the full original-record reader, and the active-profile/Household filter
controls. The existing owner-private search route was not changed. The
draft was not installed on a hosted database.

### R13 combined candidate verification

Candidate `112b45394de8010bc74648ccde68f29d35d93a38` combines the
previously browser-verified integration, protected Career search, and
the isolated Profile and Household authorization SQL draft. The offline
gate passed all 3,651 tests, the repository privacy scan, whitespace
checks, and launcher syntax. The focused signed-in HTTP and scoped SQL
run passed all 138 tests. The SQL checks used an embedded fictional
database.

The browser fixture started and Playwright discovered all 12 selected
desktop and mobile cases. macOS denied Chromium Mach port registration
(1100) before any case executed. The 12 native passes recorded above
still apply to `3ef560e`. For the combined candidate, run:

```sh
cd ~/Developer/Curated-Chaos/.local/r13-final-candidate.74dzJq
npm run test:browser -- --grep 'interpreted title search|interpreted task categories|category search opens|device activity opts|device viewing activity|universal School title search'
```

R13 remains Partial. The Profile and Household draft still needs the
trusted lock runtime, server and original-reader adapters, filter
controls, and end-to-end acceptance. Remaining approved record types
also need coverage. Final release sign-off remains open.

### R13 scoped search selection reader

The development adapter issues opaque, expiring selections for the
verified active profile, session and Household scope. Opening uses the
exact original ID and runs the database authorization predicate again.
It discards a selection after a denied recheck. The embedded fixture
verified that a different session cannot reuse the selection and that
section grant changes, unlock expiry, explicit relock and membership
removal prevent earlier selections from opening. Fresh search hides
records when the relevant access is gone. The focused SQL, Household
policy and signed-in HTTP suites passed 142/142.

The adapter resolves authorized original metadata. Wiring the live
search and full record view still depends on the trusted lock runtime
and application routes. No hosted SQL or release changes were made.

### R13 protected record coverage and revoked selections

The combined candidate already contains protected title search and
original readers for tasks (including routines, groceries, cleaning and
deliveries), notes, events, projects (including Home maintenance, career
goals and job applications), and School programs and courses. Document
name and text searches use the protected Library workflow. The scoped
profile and Household SQL draft covers task, note and event metadata.

A denied scoped reopen now retires the selection for reads already in
flight as well as future reads. The regression delays an authorized
reply, denies a second request, and verifies the delayed reply and later
attempts return no original metadata. All 148 focused scoped access,
signed-in HTTP, project-reader and document-text tests passed.

R13 remains Partial. The approved blueprint describes the eligible
inventory broadly. Domain types such as nested School assessments and
Finance records still need source-specific discovery and original readers
bound to the trusted lock runtime. The scoped draft has no live route
and does not return full record bodies. Existing private owner-only tests
do not establish live Household or lock acceptance.

### R13 scoped search HTTP routes

The opt-in workspace routes now connect scoped search and selection
opening to the existing cookie session and request protection. The
server derives the profile and provider session from verified session
data. The client can specify a Household scope and query, or an opaque
selection to open. Opening invokes current authorization again.
The focused run passed 144 tests, including the embedded membership,
permission and lock transitions and signed-in HTTP tests for denied
stale results, spoofed profile fields and request protection.

The routes require a configured scoped authorization source. Browser
controls, the full original-record view and trusted lock grant issuance
remain open. The development route tests used fictional data.

### R13 combined candidate rerun

At `787fa2339ba6c381825897c5dbe78c9722210ead`, 175 focused checks
passed against the scoped search SQL, protected workspace routes,
original project reader, and note erasure review. This revision adds
runtime and SQL changes after the earlier native 12-case pass at
`3ef560e`. The same 12 browser cases were attempted on this revision.
All stopped at Chromium launch because macOS denied Mach port
registration. No browser workflow ran on this attempt.

The exact final release revision still requires confirmation. Native
browser acceptance on it and acceptance of the new scoped workflows
remain open. The current scoped workflow is verified through embedded SQL
and fictional HTTP, with browser controls and trusted lock issuance
still pending.

Sam reported all 12 selected desktop and mobile Chromium cases passed
in Mac Terminal at `ed0ce96`. The saved Playwright status is passed with
zero failed test IDs. The tested code and fixtures match `787fa23`.
This closes the combined candidate's selected browser rerun. Final
revision confirmation and scoped browser workflow acceptance remain open.

The isolated preview can now connect its opt-in scoped routes to the
reviewed SQL through the existing development API transport. Both
operations use the authenticated actor's provider token. The new
transport regression verifies exact RPC inputs and refuses missing
session authority. All 146 focused tests passed. Trusted unlock issuance,
scoped browser controls and full original details still require integration.

The opt-in Daily Brief preview now has a profile and Household search
panel. The Household picker loads current memberships through the
authenticated database. Search and selection opening use the existing
scoped protected routes. The panel clears the result on failed access
and clears pending state on sign-out, hide and offline. Opening presents
verified original metadata. All 497 focused SQL, HTTP, controller, static
boundary and transport checks passed.

R13 stays Partial. Full original details, trusted issuance and revocation
of app/section unlock grants, lock coverage on existing search surfaces,
and native acceptance on the confirmed release revision remain open.

Scoped opening now retrieves the original note body or task, event or
project description from the same SQL statement that verifies current
membership, record permission and the section unlock. Search results
stay title-only. The preview renders the allowlisted display text as
escaped plain text. The database and HTTP tests confirm original text
is returned only on authorized open and a stale selection is refused
after access is lost. All 497 focused tests passed. The change remains
opt-in in the isolated preview.

Trusted unlock issuance and revocation, coverage for additional eligible
record types and existing search surfaces, and final native acceptance
remain open.

The opt-in scoped preview can now lock scoped search explicitly. This
clears the screen and revokes the active session's section grants in
the database. The embedded regression verifies that another profile's
lock leaves the current profile's grant intact and that the current
profile's lock denies fresh search and prior selections. All 497
focused local tests passed. Trusted grant issuance remains pending.

The SQL draft now provides a privileged unlock issuer. It checks the
exact active provider session and profile, validates the section through
the table constraint, and sets a database-controlled two-minute deadline.
Browser roles cannot call it. Local verification covers a wrong session
owner, renewal, browser denial and revocation after opening an original.
All 497 focused checks passed. The trusted runtime must still call this
issuer after verified reauthentication and coordinate issuance with lock
events. No hosted changes were made.

The scoped unlock HTTP route can now call the durable session's existing
authenticator step-up flow and a configured privileged issuer. A fresh
proof binds the owner, provider session, section and one unlock intent.
An intervening lock in the same workspace context invalidates a pending
proof. The 158 focused checks passed, including wrong section, changed
provider session, expired proof and lock during verification. The route
is unavailable without explicit verifier and issuer configuration.
The actual isolated issuer wiring, cross-process lock ordering, browser
unlock control and release acceptance remain open.

The unlock route now captures a database lock version before authenticator
verification. The SQL issuer serializes with the lock operation on the
provider session row in the lock-version table and rejects a superseded
version. A later lock removes any earlier grants. The embedded regression
verified that a stale issuer is refused and fresh verification can
obtain a grant. All 158 focused checks passed. Native concurrent SQL
acceptance, privileged adapter configuration, the browser unlock form,
and final release verification remain open.

The isolated preview now accepts an explicit unlock configuration with
durable sessions, the authenticator verifier and a privileged parameterized
database query callback. This connects both lock-version lookup and grant
issuance to the SQL draft. Only that configuration exposes the browser
unlock form. The form clears the code immediately and suppresses late
responses after reset. All 494 focused local tests passed. No isolated
host has been configured in this checkpoint. Native browser and concurrent
database acceptance, lock coverage across older search surfaces, and
final release verification remain open.

The full offline gate passed on the browser-unlock implementation in
`a26b811`: 3,657 tests, no failures or skips, plus privacy, whitespace,
and launcher checks. The new desktop and mobile Playwright fixture
exercises the Household picker, unlock, exact original text, and clearing
a stale result when reopen is denied. It uses fictional HTTP replies;
backend authorization remains covered by the SQL and HTTP suites.
Chromium failed at launch (Mach port permission denied), before either
test body ran. Native retest command:

```zsh
cd ~/Developer/Curated-Chaos/.local/r13-final-candidate.74dzJq &&
npm run test:browser -- --grep 'scoped search browser controls'
```

Hosted lock configuration and concurrent acceptance, lock enforcement on
older search surfaces and final release confirmation remain pending.

Sam reported both scoped-search Chromium cases passed on `ebfc1bc`.
The saved Playwright run confirms passed status with no failed test IDs.
This closes the fictional browser-control check. Native PostgreSQL
checkpoint `fbde982` also records contention, rollback, retry and stale
issuance passes. Its install and rollback SQL match this checkout byte
for byte. Hosted configuration, lock enforcement on older search
surfaces and final release acceptance remain open.
### R13 configured unlock and SQL verification

The focused SQL and protected HTTP run passed 144/144. The new embedded
database case connects the real privileged adapter to the draft SQL with
a fictional verifier. An incorrect code leaves search hidden. A fresh
proof reveals the authorized original, relock during proof rejects
issuance and hides the earlier original, and fresh verification restores
access. The SQL and rollback files match the native PostgreSQL 19
concurrency pass recorded at `fbde982` byte for byte.

The configured hosted verifier and its end-to-end acceptance remain open.

The direct HTTPS candidate now accepts scoped search routes only when
the outer transport and inner application both opt in. This removes the
transport configuration gap for an isolated candidate and leaves the
existing default closed. The combined HTTPS, protected HTTP and scoped
SQL test run passed 173 checks. No hosted candidate was started.

In scoped mode, Calendar day listings and selected event details now
require the Calendar unlock before reading and before returning data.
Search-issued event edit reads and reviews recheck the same lock,
and approval checks it before claiming and again before saving. The
regression confirms a previously issued Calendar selection is refused
without another source read after locking. All 186 focused checks passed.
Other search-linked action coverage and configured hosted acceptance
remain open.

### R13 integrated legacy search and scoped relock

Revision `424494b` combines scoped relock with R02's committed legacy
title-search and Calendar protections through `4573d17`. All 230 scoped,
session HTTP, Calendar HTTP, HTTPS and browser client checks passed.
The scoped panel and browser case match the two native Chromium passes
recorded in `190d8f9` byte for byte. Those passes exercised a fictional
route fixture. The draft's added unlocked-sections RPC requires its own
acceptance on the final SQL revision. The native lock and unlock
serialization functions are unchanged from the earlier contention pass.

Hosted authenticator verification and final revision confirmation remain
open. Saved search, suggestions and history still require review against
the approved lock requirements before R13 can be marked complete.

### R13 saved-search locks

Saved shortcut lists omit locked entries before counting and paging.
Loading, reviewing, saving and reading a previous version recheck
current section access. A history token can no longer reveal a prior
shortcut name or filters if the earlier scope becomes locked. Named Work
lists recheck both Personal Life and Work access. Scoped explicit lock
clears the displayed search, local suggestions, selected detail and
in-tab viewing choices. The HTTP shortcut route suppresses responses
across a lock generation change.

With scoped locking configured, all-area shortcuts with no single
implied area require all supported search areas to be unlocked. Saved
document shortcuts stay hidden because the current lock source does
not report a document section. The focused suites passed 539/539.
Independent document search/open paths, other suggestion surfaces,
and final browser and hosted acceptance remain open.
