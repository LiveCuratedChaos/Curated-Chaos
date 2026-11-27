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
