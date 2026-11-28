# R17 Step 3 · Summary preferences

Application revision tested: `3f3a398`. The checkout also includes the Step 2
verification note in `828cc7b`.

109 focused local tests passed for Brief narrative, layout, storage, and
controller behavior. The existing workflow saves summary length, detail, and
tone through reviewed Brief preferences. Narrative rendering respects section
visibility. Theme settings are independent of these preferences.

The signed-in fictional browser case covers approval, theme preservation,
omission of hidden Notes, persistence after reload, and restoring defaults.
Desktop and mobile Chromium both stopped at launch with macOS Mach port
permission error 1100. Neither executed the case.

To finish browser acceptance in Mac Terminal:

```zsh
cd /tmp/curated-r17-step2-3f3a398 &&
npm run test:browser -- --grep 'reviewed narrative preferences persist'
```

## Mac Terminal acceptance

Sam reported both cases passed after rerunning the command above from the
separate checkout at `006d0bb`. This completes Step 3 verification on the
tested candidate: 109 focused local checks and two signed-in fictional Chromium
cases (desktop and mobile). Results for other R17 steps are tracked separately.

## Reopen and reload follow-up

Checkpoint `85e2fc1` verifies that reopening saved preferences returns the
exact summary length, detail, and tone. It also checks that the theme persists
and hidden Notes counts stay out of the summary after reload. All 109 focused
local tests passed. Sam reported both fictional Chromium cases passed from
Mac Terminal against this checkpoint. Step 3 has no remaining verification on
this candidate.

## Combined local candidate

At `16559ec`, the summary verification changes were applied on top of
the refresh integration checkpoint `ccfa094`. All 153 focused tests
passed across Brief presentation, refresh, layout, and appearance. This
includes the signed-in fictional test for saving wording and changing
the palette independently.

The combined desktop and mobile browser rerun stopped before starting
the fixture because port 5316 was occupied. Existing services were left
running. The earlier Step 3 browser passes still apply to `85e2fc1`.

Once the fictional test port is free, run:

```zsh
cd /tmp/curated-r17-summary-integration &&
npm run test:browser -- --grep 'reviewed narrative preferences persist|Daily Brief saves reviewed refresh preferences'
```

Sam reported all four Mac Terminal cases passed against checkpoint `4c2e01c`:
the summary preference and reviewed refresh preference cases each passed in
desktop and mobile Chromium using fictional fixtures. The combined browser
rerun is complete.
