# R13 search lock coverage

This checkpoint follows a4ce898. Its 539 focused saved-search and shortcut-history passes remain prior evidence.

## Local verification

230 focused Node tests passed with fictional fixtures. The new HTTP cases cover independent document route refusal with all named sections unlocked, pending search-origin task edit and completion refusal after relock, and refusal to reopen or save an already-opened search-origin note after relock. Both mutation fixtures retain the original record.

Independent document search, extraction, download and filing suggestions fail closed when section lock enforcement is active. Document metadata has no authoritative lock section, and the existing saved document-search policy already excludes unclassified documents. Existing owner-private document search and filing tests pass with section lock enforcement disabled. The browser clears the document view on explicit relock.

Search-origin record readers recheck the section for original task, note, School and project selections. This reaches history source resolution and reused selection readers. Search-origin task and note edit approvals, task completion and reopening, and removal review and save use current section checks. Search-origin project task summaries reject a linked task or project in a locked section before returning titles or counts.

## Project editor follow-up

231 focused Node tests passed with fictional fixtures after adding search-origin project editor checks. The general editor now rechecks its project section for a direct read. Linked-record and mutation routes require all named sections to be unlocked because they can expose or update more than one section. The new HTTP case opens the editor, stages a review, relocks, then verifies that direct reads, receipt reads and approval are refused and the original row stays unchanged. The browser clears the general project editor on explicit relock.

## Remaining verification

Carry the cross-tab relock and suggestion evidence forward to the confirmed release revision and rerun affected checks there if its code or configuration differs. Positive document search in lock-aware mode needs an approved authoritative document lock scope. Hosted acceptance and release revision confirmation are pending.

No hosted environment or production data was used.

## Cross-tab browser follow-up

A same-origin broadcast sends only the lock signal. Receiving tabs clear search details, interpreted filters and existing-record drafts and ignore earlier UI responses. The browser fixture stages an open scoped result, an interpreted query, and an unsaved note edit in a second tab. It checks that relock clears them and a fresh scoped search omits the result.

188 focused Node checks passed, including signed-in HTTP lock checks, document filing and content search, and interpreted-filter checks. All six selected Playwright cases stopped at Chromium startup with macOS Mach port permission denied before any browser test body ran. The local directory named final candidate is at 4573d17 and predates these changes. Release acceptance remains open until the intended revision includes the changes and the selected browser cases pass there.

The subsequent Mac Terminal rerun reported all six selected Playwright cases passing on ee82b46. It covered desktop and mobile Chromium for cross-tab relock, scoped-search controls, and interpreted title search. The scoped browser cases use fictional route fixtures. The local final candidate remains at 4573d17, so these results are recorded against ee82b46.

## Documents lock

The owner-private Library spans folders and linked areas, so Documents
has its own section unlock. A folder, tag or linked record does not
authorize Library access. Saved document shortcuts also require Personal
Life access, and School document-link review requires School access.
The Documents unlock is issued and revoked through the same verified
session functions as existing section unlocks.

The signed-in HTTP test verified name and full-text results, exact
original bytes and selected page text with Documents unlocked. Relock
blocked fresh queries and earlier choices and withheld a download
already in flight. Embedded SQL verified that granting Documents does
not unlock an ordinary record section. All 251 focused tests passed.
The SQL draft has changed since the earlier native test. Hosted
installation and final candidate browser acceptance remain pending.

## Hosted HTTPS preflight

Candidate `daa60ace4ce5690d8522fc2c675667ebdbd52bab` passed 181 focused
scoped SQL, signed-in HTTP and HTTPS transport tests. The install SHA-256
is `1fe8f5cc046cf9e31aefc16e4095f2d48f20290e7920a63fe42cf7cd842e2579`.
The rollback SHA-256 is
`087b87a23491223d876ccc4b58cbb2aac1d43ffcbab38edeb27b5924983a3905`.

The available Desktop bundle points to `aedcfea`, which predates the
Documents lock. No approved R13 HTTPS endpoint is recorded in the
checkout. The R12 target is referenced in its prior handoff only. Hosted
verification requires the isolated R13 URL and confirmation of its
fictional database target and deployed revision. The signed-in test
must use the enrolled disposable account and verify original content,
absence of results after relock, and rejection of the earlier selection.
No hosted test or schema mutation was performed in this preflight.

The isolated HTTPS launcher now accepts `--r13-scoped-search`. It binds
loopback port 5343, requires an explicitly approved fictional project
and a dedicated exact HTTPS origin, and uses the disposable account's
verified authenticator. It checks enrollment and scoped SQL readiness
before listening. The R13 outer transport exposes scoped search and
does not expose note erasure. This launcher verifies scoped originals
such as fictional notes. Document Library browser acceptance uses the
document-enabled candidate separately.

The entry point is
`node tools/start-r12-isolated-preview.mjs --r13-scoped-search` with the
isolated server environment variables set privately. It needs the
reviewed SQL already installed and dedicated host routing and TLS.
The readiness query checks object availability and the Documents
constraint. Compare the reviewed SQL fingerprint with the installed
revision as part of hosted acceptance. The 40 local configuration,
transport and scoped SQL tests passed. No hosted database was changed.

## Physical iPad Safari cross-tab retest

Sam reported that an open fictional note cleared after switching to a
second Safari tab and back, with no lock action taken. Both tabs were
already loaded and shared the fictional sign-in. This control run makes
the already-open detail invalidation check inconclusive. The cause of
the detail clearing during a normal switch was unverified. In an earlier
run, after locking in tab one, fresh searches in both tabs hid the note.
Keep physical iPad verification of cross-tab invalidation open.

Source inspection identified a sufficient explanation for the control
result: the private workspace clears its in-memory views and scoped
search panel on a hidden visibility transition. Returning to the tab
restores the signed-in workspace. Keep that privacy behavior enabled.
For the open-view acceptance check, keep both Safari windows visible
and first confirm the note remains open while moving focus between
windows. Record lock-triggered invalidation only if that control passes.

## Hosted-backed browser acceptance

On the isolated HTTPS preview at port 5343, the disposable account
successfully unlocked Personal Life with its enrolled authenticator.
An active-profile search found the fictional note and the verified
original panel showed its body. Explicit relock cleared that panel,
and repeating the same query returned no matching records. This used
the hosted isolated Supabase database. Catalog checks confirmed the
installed scoped SQL and Documents constraint and that authenticated
clients lack permission to grant unlocks. The earlier selection was
removed from the UI. A direct hosted response to an earlier token
was not captured in this browser run.

## Hosted stale-selection verification

Sam reported the passing Mac Terminal run of
`tools/verify-r13-hosted-relock.mjs` at `eb18bfd` against the isolated
HTTPS preview on port 5343 and Supabase test project
`raiuyopzigtkorijzdrz`. The preview launcher checkpoint is `38e43f8`.
The installed scoped-search SQL was applied from the reviewed file with
SHA-256 `1fe8f5cc046cf9e31aefc16e4095f2d48f20290e7920a63fe42cf7cd842e2579`.

The verifier confirmed the disposable account, fresh authenticator
unlock and original fictional note text. Original open returned HTTP
200 and relock returned HTTP 200. The same earlier selection returned
HTTP 409 without source data. A fresh search returned zero results.
This closes the isolated hosted scoped-search relock check for this
candidate. Final R13 release acceptance remains separate.

## Physical iPad Safari cross-window pass

Sam confirmed the fictional note remained open in the left Safari
window until they tapped Lock scoped search in the right Safari window.
The open detail then disappeared in the left window without a manual
refresh. This passes the open-view invalidation check using two visible
windows and the local fictional preview. The earlier fresh-search check
also passed in both tabs after locking.

## Owner-approved release candidate

Sam approved candidate `729466f3029c2611b224f246591cebe111938e4d`.
On that revision, all 148 focused signed-in HTTP and scoped SQL checks
passed, including the Documents lock. Playwright discovered eight
desktop and mobile cases for document reopening, scoped search,
cross-tab relock, and interpreted search, but macOS blocked Chromium
startup before any case executed. Final browser sign-off remains open.

## Final browser acceptance

Sam reported all eight selected desktop and mobile Chromium cases
passed in Mac Terminal. The clean checkout's saved Playwright result
reports passed with zero failed test IDs. The run used b510024, whose
only change from owner-approved candidate 729466f is this handoff.
The run covered original document reopening, scoped search, cross-tab
relock, and interpreted title search. R13 acceptance is complete on
729466f with the earlier focused HTTP/SQL, isolated HTTPS, and physical
iPad evidence recorded above.

## November 30 worker integration

Merged the approval record `854f85f` (approved application `729466f`)
with baseline `7bb0de1f1d352fd3ac7c378f755b50ed3c7fa79d` on
`codex/r13-nov30-integration`. Resolved 19 file conflicts. The baseline
retains its R24 and R14 evidence, Quick Add, Brief history, Household Brief,
Calendar, and project workflows. R13 scopes, relock, original-record
handoffs, Favorites, and saved shortcuts have focused regression coverage.

756 focused HTTP, embedded SQL, controller, HTTPS transport, search and
Favorites tests passed with fictional data. The Documents lock and stale
download checks run on Linux. Successful native text extraction remains
covered by the macOS branch of the original test and requires a Mac rerun.

The selected desktop and mobile Chromium suite discovered 16 cases.
The browser executable was unavailable and no test body ran. Retest
cross-tab relock with an open original, a pending edit, and interpreted
filters on the combined revision. The prior physical iPad and isolated HTTPS
runs apply to the approved reference; rerun the affected controller and
transport scenarios before carrying their sign-off forward.

The combined application revision `26ab75a83fddf30bc57b50b0ccb5cc44745bcf86`
passed the Linux offline gate with 3,788 of 3,788 tests. Repository privacy,
whitespace, and launcher syntax passed. The gate excluded the Mac-only
Calendar native transfer suite. Playwright discovered 308 total cases across
the two Chromium profiles. A Chromium installation retry received HTTP 403
from the download server. Browser execution remains pending on a runner with
the required executable.
