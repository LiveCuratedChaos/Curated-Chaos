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
