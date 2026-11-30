# R13 Step 5 search privacy verification

The approved blueprint section 3.2 requires optional search history and
Recently Viewed, both off by default, with profile-managed retention
and deletion. It also requires that sensitive, locked and unauthorized
content stay out of search, suggestions, previews and history.

This checkout is based on 7aa4a8b. The fictional handler/controller,
finance privacy, search, saved search, and Favorites suite passed
540/540 with zero failures or skips. Existing scopes and covered
privacy controls include disabled access after privacy clearing,
late results after sign-out, and invalidation of selected reads and
saved-search reviews. Explicit named shortcuts keep their own
reviewed lifecycle and versions.

No automatic search history or Recently Viewed collection, profile
opt-ins, user-configured retention, or deletion workflow for those
histories was found in this checkout. The absence of automatic
collection provides default-off behavior today. The named shortcut
history is separate and does not satisfy the approved controls.
End-to-end lock and scope acceptance for the new history surfaces
also remains open. Step 5 remains Partial. No application code,
production data or hosted schema changed in this verification.

## Approved storage decision

Sam selected device-only Search History and Recently Viewed. Keep both
off by default, scoped to the signed-in profile on the current device,
with separate opt-ins, retention controls and deletion. Device-only
entries and their settings must stay out of synchronized preferences,
saved shortcuts, and encrypted workspace exports.

The current search views issue short-lived, session-bound selections.
Persisting those selections would leave unusable handles after reload;
persisting rendered result payloads would allow stale private metadata
to bypass current access checks. Before displaying or reopening an item
from device history, resolve it against the current protected read path.
Keep history hidden during privacy clearing, sign-out, or unavailable
authorization. Existing named shortcut behavior stays independent.
This records the storage decision. Implementation and acceptance remain
open.

## Device activity implementation checkpoint

The signed-in search workspace now has two independent device-local
activity controls, off by default, with 1-, 7-, or 30-day retention
and separate Clear actions. The profile's local browser storage keeps
only bounded timestamps from verified searches and selected task/note
reads. Disabling a log clears its timestamps. The panel is hidden when
signed out, offline, or financial privacy is active. No query text,
record IDs, saved content or session capability is retained in these logs.

All 609 focused tests passed in handler mode, covering storage defaults,
profile separation, retention and deletion as well as existing
controller, search, Favorites, privacy and preview guards. Step 5 stays
Partial. A searchable/reopenable history across all eligible surfaces
and its current-authorization check remain open, as does browser
acceptance for the new controls. No hosted schema or data changed.

The new signed-in controller check passed. It covers enabling local
search activity, recording a verified fictional search, storing only a
timestamp, clearing the log, and hiding the panel on privacy clearing.
The new browser case covers opt-in, retention selection, reload, clearing
and sign-out on desktop and mobile. Playwright found both cases, but
macOS denied Chromium Mach port registration before either body ran.
Run the two cases in Mac Terminal with the command in the handoff.

Sam reported two native Chromium passes for the device activity case
on f4d065491302d7ab9896a0e5e05f0da226f55753. The checkout's Playwright
last-run record showed passed status with no failed test IDs.
This closes desktop and mobile browser acceptance for the implemented
timestamp controls. Searchable history and authorized reopening across
eligible surfaces remain open. Step 5 remains Partial.

### Device-local search reruns

Search activity now lists eligible searches under **Run a past search**.
A search with an empty title field can retain verified record type,
section, status, priority, fixed dates and supported Calendar filters.
Free text, document searches, custom Calendar category names and
result contents are excluded from reruns. Existing timestamp-only
entries remain readable. Retention, opt-out and Clear also apply to
rerun filters.

Choosing a search checks that the entry still exists for the current
profile and is available in the current workspace, then runs the normal
authenticated search with fresh results. No result cache or historical
read handles are stored. All 511 focused checks passed after the final search-controller edit.
The full suite run started before that edit and passed 3,637/3,637. The controller and storage checks cover exact
rerun filters, clearing stale buttons, profile separation, expiry and
exclusion of private text.

The desktop and mobile fixture cases now cover a reload, a fresh search
request and keyboard focus on the results. Browser execution remains
pending on 1587ef9e6460465f0f105f1ed980e7a5394160be. After port 5316
became free, the fixture server started and Playwright reached both
launches. macOS denied Chromium Mach port registration (1100) before
either test body ran. Run the same cases in Mac Terminal:

```sh
cd /Users/sam/Developer/Curated-Chaos/.local/r13-step5 && npm run test:browser -- --grep 'device activity opts in locally'
```

R13 Step 5 remains Partial pending browser acceptance and authorized
reopening for Recently Viewed.

The native desktop and mobile runs both reached the filter-only search
and received results. Both stopped at the rerun button visibility
assertion because the activity panel collapsed during the busy render.
The controller now retains the panel's open state across that render.
All 511 focused checks passed, including an assertion for the open panel
after search. Native Chromium rerun acceptance remains pending.

Sam reported two native Chromium passes on
1fc66992d3d2a4f97010e966aa37663bae75ef92. The clean checkout's Playwright
last-run record confirms passed status with zero failed test IDs.
This closes the desktop and mobile rerun checks for filter-only search
history. R13 Step 5 remains Partial pending authorized reopening from
Recently Viewed.
