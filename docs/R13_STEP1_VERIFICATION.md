# R13 Step 1 verification

Step 1 is complete for existing title search, keyboard access, and the
compact Search widget. The verification checkout starts from e6de1c5.
The keyboard browser case now waits for the enabled search input,
matching the native-tested case in the local audit at 843f524.

The focused handler run passed 389/389 with no failures or skips.
It covered title search, signed-in search across existing record types,
keyboard/controller behavior, and compact Search widget and layout
behavior with fictional data.

The local audit records all 28 selected native browser cases passing,
including desktop and mobile title search and compact widget cases,
and the corrected desktop/mobile keyboard cases. The selected case
bodies, browser config, fictional server and search UI match this
checkout. The audit's CSS-only difference applies to Calendar
Favorites with an open day drawer. The session HTTP difference changes
durable CSRF precedence and opt-in deletion diagnostics. The browser
fixture uses in-memory sessions whose inspect response has no CSRF field.
The retention and isolated HTTPS differences are outside these workflows.

An independent Playwright rerun discovered all six cases. Port 5316
was initially occupied. After it became free, Chromium launch failed
before test bodies with macOS Mach port permission denied (1100).
The browser result above uses the matching native audit evidence.

R13 as a whole remains Partial. Additional record types and category,
profile, and Household filtering are still open. No production, live
data, hosted schema or release-branch changes were made.

## Private task category search

Daily Brief title search now offers Routines, Groceries, Cleaning tasks,
and Deliveries. It matches the existing canonical private tasks using
their validated category data before counting, paging or issuing
actions. Existing date, section, task status and priority filters still
apply. The saved shortcut and device-local filter-only rerun formats
retain the selected category. The result still opens the original task
through the existing permission-checked reader.

577 focused tests passed with no skips or failures. The regression
checks cover existing and malformed category metadata, original-action
binding, an active draft, signed-out and foreign responses, protected
request rejection, and refusal of arbitrary profile and household scope.
The repository privacy check passed. Desktop and mobile fixture cases
were found, but macOS denied Chromium Mach port registration before the
test bodies ran. Run the native cases with:

```sh
cd /Users/sam/Developer/Curated-Chaos/.local/r13-step5 && npm run test:browser -- --grep 'category search opens the original grocery task'
```

Step 1 remains Partial. The signed-in search endpoint is owner-private.
The Household Hub draft offers active membership choices and aggregate
counts only. Household and profile search still require a verified
source that lists authorized shared records and checks current profile,
household membership, section grants and lock state again when a result
is opened. Remaining record types without a protected search and
original-read adapter are still open. No database or release change
was made.

Sam reported two native Chromium passes for the original grocery task
case on e8ae344899420b574fdd8030331f52ab76c5ee1a. The clean checkout's
Playwright last-run record showed passed status with no failed test IDs.
This closes desktop and mobile browser acceptance for private category
search. The remaining Step 1 scope above stays open.

## Home maintenance search

Daily Brief can filter title search to Home maintenance. The search
projects only the existing project summary and the asset kind. A result
opens the same owner-private Home project through its selected reader.
Opening rechecks identity, ownership, visibility, deletion, version and
the current validated asset profile. The search never returns asset
notes or receipts. Signed-in HTTP fixtures verify that an ordinary
same-title project is excluded and that losing asset eligibility or
access invalidates the result.

This adds the Home maintenance project type to the protected private
inventory. Household search and general app or section lock enforcement
remain open pending a current authoritative access source. The release
checklist does not enumerate the other remaining types individually.
