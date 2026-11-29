# Saved Daily Brief presentation

November17 checkpoint. This completes a bounded section-presentation workflow under R17; it does not complete narrative controls, all domain/household sections, historical snapshots, refresh scheduling or the full widget canvas. RELEASE_CHECKLIST.md remains authoritative.

## Workflow

Customize Daily Brief reads the current owner's saved settings. Each of eight core sections can be moved up/down and set to Expanded, Collapsed or Hidden: due tasks, upcoming tasks, undated tasks, completed tasks, today's events, upcoming events, note titles and current projects. Missing layout settings use the existing order, with Completed tasks collapsed. Invalid, duplicate or future-version layouts fail closed instead of silently overwriting them or revealing default sections that the owner may have hidden.

The editor changes only a temporary draft. Review lists the proposed complete order and display choices. Approval saves and verifies that layout, reloads the Brief, and survives subsequent page reload/navigation. Reset to defaults is another reviewed change. Cancel changes nothing. Native disclosure toggles are temporary for this visit; saved presentation changes go through Customize Daily Brief.

Hiding a section never deletes records or changes source/account/household access. Tasks remain available in Tasks even when their Brief section is hidden. A hidden Projects section avoids its optional overview request; this is an economical display choice, not provider revocation. Typed Task/Note/Calendar workspaces neither fetch Brief layout settings nor expose this editor. The general provider panels and future domain sections still require the remaining approved configurable-widget work.

## Storage and authorization

`src/private-brief-layout.mjs` validates exactly one schema-versioned ordered entry for every supported section. Only known IDs and three presentation states are accepted. Layouts cannot contain source permissions, household grants, filters, arbitrary widgets or record mutations.

`server/private-brief-layout.mjs` extends the existing private `brief_preferences` payload only at `briefLayout`. Existing palette/density, amount privacy, navigation, sources, quiet hours and unknown extensions remain exact. Missing preferences use existing supported defaults on the first approved save. Unsupported, foreign, deleted, duplicate or malformed preference records block the operation. Existing unique active-preference protection prevents competing first saves from creating/replacing a second copy.

Read/review views and approvals expire within five minutes. HMAC base tags bind the complete current record, including unrelated preference changes, version and canonical PostgreSQL microsecond timestamps. Save requires the exact owner/session, one consumed review and mandatory fresh preflight. Optimistic storage protects the gap after authorization. Acknowledgement must have the exact next revision, payload and creation identity; a full reread must match before success. No upsert, automatic retry, access expansion or schema migration is involved.

The panel retains pending-save guards across reset, offline and session clearing, blocks new actions until settlement, and suppresses late private content/success. Uncertain saves preserve a locked copyable layout and require inspection/new review. Permission loss hides the editor. The controller includes it in cross-editor/navigation blockers without making its own permission predicate depend on its own blocked state.

## Activation and acceptance

The new explicit flag is `--allow-private-brief-layout-reviewed`, requiring the private Brief and dashboard. Defaults are off. `makePrivateSessionPreview` and the direct-TLS candidate carry the protected read/review/save/cancel workflow with existing cookie/origin/CSRF boundaries. Static configuration advertises it only when enabled. The owner launcher and running owner app were not changed or restarted; only fictional acceptance fixtures enable it here.

All2,080 local tests pass with zero failures/skips/cancellations; privacy/content, whitespace and launcher checks pass.40 new checks cover model/service/panel, exact microsecond handling, payload preservation, stale/expired/foreign/replayed approvals, reset/offline/uncertain saves, embedded storage, unique first-save contention, HTTP/HTTPS round trips, opt-in guards and controller presentation. Independent read-only review found no required integration fixes.

Fictional browser acceptance moved Notes first, hid due tasks and Projects, expanded Completed tasks, collapsed today's events, reviewed/approved and reloaded the page. It verified saved ordering, hidden source records still present in Tasks, opening a collapsed event section, reviewed default restoration, unchanged saved appearance,390px editor width (scrollWidth375) and sign-out clearing. Temporary fictional session/tab/server were closed.98 desktop/narrow browser executions are prepared, including this journey; standalone Chromium remains sandbox-restricted, so discovery/manual evidence is not98 automated passes or physical-device acceptance.

## Recovery and remaining release gates

No actual profile, credentials, provider, archive/key, database schema, production, hosted CI, branch/publication, spending or deployment was touched. The storage acceptance used only disposable embedded fictional PostgreSQL. Existing local changes remain preserved.

Source rollback can turn off the new flag without touching saved records. The new `briefLayout` extension must remain preserved by other preference writers even while its UI is off. If reverting code, remove only this feature's route/panel/rendering/config additions; preserve earlier Calendar, hierarchy, recovery, search and overview work in shared files. Do not restore whole files or replace a preferences payload from an old checkpoint. Undo a confirmed real layout change by reading current settings and reviewing a new desired layout; never overwrite unrelated later edits.

R17 remains Partial for profile tone/length/detail, other sections and household selection, refresh schedules/triggers and optional protected history/snapshot retention. R18/R20 retain the broader widget/navigation/category/synchronized-preference requirements. Actual enabled-account/device/multitab acceptance and all full-release gates remain.

## Seven-day presentation integration — verified November17

The date presentation extends the same saved layout to schema version2: Single day, Seven-day strip, or Detailed week; rolling seven-day range or calendar week; Sunday through Saturday as week start. Existing strict version1 layouts read with single-day/rolling/Sunday defaults, without an automatic write. A reviewed change upgrades only the layout extension. Unsupported future versions remain blocked. Date-disabled editors retain existing date choices even when resetting section order.

Date-only arithmetic uses UTC civil dates independently of device timezone and daylight-saving transitions. The selected anchor never silently moves. At the supported2000–2100 boundaries, the range is explicitly clipped rather than filled with different dates. Strip navigation requires no additional inventory read. Detailed week uses one bounded inventory for every displayed day and a sparse, expiring read-only response: complete counts and at most three task/event titles per day, with no record identities, descriptions or write capabilities. It does not refresh providers or generate historical activity. Due/overdue tasks may appear on several days; completed tasks are excluded according to their current state. Undated tasks are not assigned artificial dates; spanning events are labeled continuing.

Both the existing Brief date scope and reviewed-layout scope are required. The owner launcher remains unchanged and the feature remains off there. These controls do not complete historical snapshots, cross-domain narrative generation or the remaining approved release scope.


### Seven-day acceptance and recovery

All2,121 local tests pass with zero failures, skips or cancellations. Privacy/content, whitespace and launcher syntax checks pass. The41-check increase over the prior2,080 checkpoint covers strict v1 compatibility/v2 date preferences, civil-date boundaries/DST, current-record summaries, one-read HTTP/HTTPS contracts, exact scopes/authentication/CSRF, unavailable/empty states, private-detail exclusion, preserved selected-note capabilities, late logout/revocation, controller navigation/section privacy and scoped expiry. Independent review found no required route or controller fixes.

Fictional browser acceptance saved a Monday-start calendar-week strip (November16–22), opened November18 and verified its full selected-date Brief, returned to Today, saved the rolling detailed week (November17–23), verified the actual fictional task/event counts and overdue repetition, reloaded the saved choice, hid both summary sections, restored reviewed defaults, and signed out. At390px the document width was375px; no horizontal overflow. The temporary fictional server/session/tab were stopped/cleared and viewport override reset.100 desktop/narrow browser executions are prepared and discovered; the standalone Chromium sandbox restriction remains, so this is not a claim of100 automated browser passes or physical-device acceptance.

Recovery needs no database migration or data rewrite. Disable reviewed-layout or date scope to stop week access; preserve saved v2 layouts and unrelated payload extensions. Old code that only accepts v1 must leave v2 data intact rather than downgrade/overwrite it. To change a saved date presentation, fetch current preferences and review/approve a new layout. No owner launcher activation/restart, real account/provider/record/archive/key/credential/schema change, hosted CI/publication, purchase or production deployment occurred. The full release remains unfinished; R17 retains all uncompleted approved requirements.


## Saved narrative presentation — verified November17

Layout schema3 adds independent Brief length (Short, Standard, Detailed), detail (Overview only or Include record titles) and tone (Elegant & Warm default, Professional, Gentle). The same read/review/approve/verify flow saves these choices without changing theme, source permissions or records. Strict schema1/2 values canonicalize safely without automatic writes; malformed/future layouts remain blocked. Reset defaults is reviewed. Unknown payload extensions and exact creation metadata remain preserved.

`src/private-brief-narrative.mjs` generates bounded plain text locally from verified current private task/event/note counts and the separately verified optional project overview. Short/Standard/Detailed cover at most2/4/8 expanded sections in saved order, with1/2/3 optional titles per section. Full matching counts drive facts rather than capped displayed rows. Hidden and collapsed sections contribute neither facts nor titles. Past calendar events may remain supported without belonging to selected-day event facts. Current completion is never described as completion on a historical date. No body, identity, capability, money, priority judgment, provider refresh, AI call or paid service is involved. This is a bounded core-record summary, not completion of cross-domain intelligence.

The root escapes paragraph text and points to supporting records below. Invalid/future/expired records yield an unavailable state. Freshness lasts at most five minutes and never exceeds source/session expiry; included project facts can shorten it. Expiry replaces only the summary region without fetching records or disturbing another editor's focus. Reload, offline, logout, account change and disposal clear owned timers/private content. The narrative is absent from typed workspaces and when the existing reviewed-layout flag is off. Owner launcher remains unchanged.

Acceptance:2,153 local tests pass, zero failures/skips/cancellations; privacy/content, whitespace and launcher checks pass. Independent privacy/lifecycle review found no remaining required fix after correcting supported past-event reconciliation. Fictional browser verified detailed/title/professional review+save, hidden-note exclusion, unchanged Coastal theme, reload persistence, reviewed standard/overview/Elegant & Warm defaults, restored note,390px no overflow (document375px), and sign-out clearing. The disposable server/session/tab were stopped/cleared and viewport reset.102 desktop/narrow cases are prepared/discovered; standalone sandbox restrictions still prevent claiming102 automated passes.

Recovery: disable the existing reviewed-layout flag to remove this presentation. Preserve all saved schema3 and unrelated preference data; earlier code must not downgrade newer saved layouts. No database migration is needed. Revert wording choices by fetching current preferences and approving desired changes. No owner runtime restart, production/schema/provider/actual record/credential/archive change, hosted CI, publication or purchase occurred. Remaining R16/R17 cross-domain, household, schedule/change refresh and protected historical snapshot requirements are retained.


## Configurable School input — verified current November17 checkpoint

Layout schema4 adds School as a ninth supported section, Hidden by default. Strict schema1/2/3 layouts retain their eight legacy entries and canonicalize in memory with hidden School, without automatic writes. Schema4 requires all nine entries; future versions and malformed layouts remain blocked. Showing School does not grant source access: the separate existing School-read scope is still required. A hidden School section makes no automatic School request; unsupported scope shows unavailable rather than zero.

An explicitly included expanded/collapsed School section fetches one sparse verified program/course snapshot during Brief loading. Notes, assessments and agenda bodies are never part of that automatic read. The profile and School viewer share the snapshot, so View saved School opens the cached metadata without another fetch. Supporting course details still require an explicit, validated member selection. A manual School refresh updates the Brief snapshot without reloading core records. Optional source errors verify the active owner and preserve the valid core Brief; revoked or changed sign-in clears private data.

The source section labels current saved-course state separately from the selected date/history. Expanded School may contribute verified program/course/current-completion facts and bounded course titles to the local narrative, within its existing length/detail choices. Hidden/collapsed School contributes nothing to the narrative; core task counts remain separate. Source/session/five-minute expiry bounds remove School facts/actions and rearm the remaining valid core narrative without fetching data or disturbing outside input focus.

All2,302 local tests pass with zero failures/skips/cancellations, plus privacy/content/whitespace/launcher checks. Independent review found no required fixes. Fictional browser verified default hidden state, reviewed inclusion,4-course/3-currently-complete facts, narrative provenance, shared cached viewer, explicit notes,390px no overflow (document375px), reviewed hiding, reload persistence and session cleanup.112 desktop/narrow browser cases are prepared/discovered, not claimed executed. The temporary fixture server/session/tab were cleaned up and viewport reset.

Recovery: disable School read to prevent access, or review School back to Hidden to prevent automatic metadata reads. Preserve saved schema4 and every other preference extension. Older layout-only code must leave newer values intact rather than downgrade/overwrite them. No real record/schema/provider/credential/archive/production change, owner restart, hosted CI, publication, AI call or spending occurred. Cross-domain intelligence, other remaining sources, School writes/canonical tasks, history and refresh scheduling remain required release work.

### Preserved Brief history boundary

Date browsing filters current records. Revisiting an earlier date after a task
changes returns the revised title and current completion state, with the current
check time. This behavior is covered by a fictional regression test. Neither
the selected date nor the check time establishes a historical record of what
the Brief showed on that date.

The approved blueprint calls for an independent, optional history of read-only
captures. A capture needs its own capture time and Brief date, with display
content drawn from sources available to that profile at capture time. Before
reopening a capture, recheck current source permissions and locks. Historical
content must never carry live edit or approval handles.

Still open are protected capture storage and reads, reviewed per-profile
manual and scheduled capture choices, history navigation, retention including
indefinite preservation, and favorite protection subject to privacy and
deletion rules. The existing refresh schedule updates the current Brief.

### Snapshot browsing and manual capture

The opt-in Daily Brief panel requests a saved snapshot list only when the
user opens it. The signed-in list route uses the same owner and retention
cutoff as a selected snapshot read. Expiry is evaluated before pagination.
Favorites remain eligible under the storage policy. The list returns only
snapshot IDs and dates for entries with at least one currently permitted count.
Opening a snapshot rechecks those permissions and expiry independently.
Retention configuration should continue to use the shared storage cutoff
for both list and read.

The panel labels the Brief date and the Eastern capture time separately.
Manual capture uses the existing approval route. After an unconfirmed write,
the panel directs the user to check history before trying again. Historical
counts are rendered separately from the current Brief. Sign-out, offline,
and the workspace lock notice clear the historical display.

The fictional browser fixture is enabled with `CC_TEST_BRIEF_HISTORY=1`.
Enabled-account storage and permission wiring, scheduled capture, and profile
retention configuration are tracked separately.

### Combined snapshot browser acceptance

Revision `a0845a3e1059a62237fae8656d174a68fd6ee60d` passed all seven focused
snapshot service, signed-in route, panel, and isolated PostgreSQL tests.
All six Chromium cases were attempted on the fictional preview. Desktop
and mobile Chromium stopped at macOS Mach port permission error 1100 before
running assertions. Native Mac Terminal acceptance remains pending.

```zsh
cd /tmp/curated-r17-ui-acceptance &&
npm ci --offline --ignore-scripts --no-audit --no-fund &&
CC_TEST_BRIEF_HISTORY=1 npm run test:browser -- --grep 'Brief snapshot history (requires|keeps)' &&
env -u CC_TEST_BRIEF_HISTORY npm run test:browser -- --grep 'Brief snapshot history controls are absent'
```

Native Mac Terminal acceptance with fictional data:
- The two disabled-history cases passed on desktop and mobile Chromium at
  `9885af3fca0d4f17b5c764754fd1fdac25fa0fa3` (application base `a0845a3`).
- The first enabled run found the panel was initialized but omitted from the
  dashboard render. `7587b4cac70affc04ab9537c152f800f23c3c4a2` fixed the render
  and passed 335 focused tests.
- All four enabled cases subsequently passed on that fixed revision (3.5 s).
  Desktop and mobile verified approved capture and reopening, access loss,
  interrupted capture, and continued access to the current Brief.

### Closed-app morning summary host

The morning host runs against an explicitly supplied trusted PostgreSQL
transaction and current access reader. The reader must lock or transactionally
verify the account's grant for the full private core inventory and return its
revision. Missing grants, missing saved opt-in and layouts without eligible
expanded sections skip the run. The host derives the revision from the grant,
saved layout and current private task, event and note versions. The signed-in
read uses the same host and returns no saved result after revocation or a
revision change. Explicit historical capture uses its separate workflow.

The embedded PostgreSQL rehearsal runs at 7 a.m. Eastern before any sign-in.
It reopens the persisted result through the fictional signed-in Brief and
verifies withdrawal after source changes, opt-out and revocation. Connecting an
approved runtime job and its account-grant reader remains a deployment step.
