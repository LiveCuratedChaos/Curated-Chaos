# R13 Step 4 verification

Complete for the agreed Favorites reopening and Calendar pointer scope
on the Step 3 baseline 535fe97. Integrated the locally verified desktop
stacking rule from c4b776f and the matching pointer-driven test. When the
Calendar day drawer is open, the Favorites controls remain clickable.
An unverified event reply leaves the drawer open. A successful favorite
opens one read-only original and returns focus to its date on close.

All 50 fictional Favorites, Calendar and document recovery handler and
unit checks passed with zero failures or skips. The Calendar, School and
private-document Favorites browser case bodies and stylesheet match the
native-tested audit at 843f524 byte-for-byte. Playwright discovered all
six desktop/mobile case combinations. Reused the audit's native passes,
including the final desktop pointer retest, with browser fixture and
runtime matching as described in Step 1. No fresh native run was made.

The broader R13 checklist remains Partial. No production or hosted
changes were made.
