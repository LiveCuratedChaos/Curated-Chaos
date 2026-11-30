# R22 provider lifecycle acceptance

Use a separate checkout of the exact candidate revision. Record `git rev-parse HEAD`, the test date, the approved environment identifier, the enabled provider paths, and the outcome and evidence for each gate below. Keep secrets, session cookies, and private provider IDs out of evidence.

## Environment

Use the approved disposable Google account and isolated OAuth client with fictional Gmail and Calendar records. Confirm the app development project separately. Existing grants, production projects, access settings, and paid services are outside this test. Obtain explicit authorization for the disposable test grant before beginning consent, reconnect, or revocation.

For the local-only gateway, use the private configuration expected by `tools/connections-server.mjs` and the callback `http://127.0.0.1:5301/auth/google/callback`. Start with the expected app development project and active-session checks enabled:

```sh
npm run start:connections -- --require-active-development-session --session-check-project=APPROVED_DEV_PROJECT_REF
```

Open `http://127.0.0.1:5301/auth/google/` and sign in normally with the enabled development account. Keep import writes disabled until a specific fictional selection and item cap have been approved. The local launcher alone supplies no hosted credential evidence.

## Cases

| Gate | Action and evidence | Initial outcome |
| --- | --- | --- |
| Authorization | Authorize each approved provider separately and save a bounded source/date selection. Record the scope shown, saved selection, and initial unknown manual-check time. | Live run pending |
| Manual refresh | Create one fictional provider record inside the selected window and one outside it. Preview, change an in-window record at the provider, and preview again. Record the changed result, excluded record, and advancing successful check time. Confirm incomplete or denied reads produce no review snapshot and preserve the last successful check. | Live run pending |
| Save conflict | With separately approved fictional writes, save an item once. Review the same item again, then edit the original at the provider and review it again. Record unchanged and conflict counts and confirm the saved copy retains its original contents and revision. | Live run pending |
| Pause and resume | Pause, confirm the preview controls are removed, reload, and confirm the connection remains paused. Resume and confirm the current selection is available and a fresh explicit preview succeeds. Pause and resume while an earlier provider request is in flight and confirm that request supplies no review snapshot. Confirm any earlier preview or prepared save review requires a fresh read. | Live run pending |
| Revoke and reconnect | With the approved disposable test grant, verify the agreed revocation behavior and confirm subsequent preview fails without publishing a result. Reconnect with the approved scope, record how the old and replacement connections are presented, and confirm fresh preview works. Existing saved copies should remain available under their current access rules. | Live run and app revocation support pending |
| Hosted credentials | On an explicitly approved hosted test target, verify client-secret isolation, target and callback binding, and safe failure with unavailable credentials. Record only sanitized outcomes. | Hosted target and implementation evidence pending |

Run the local regression tests after the candidate revision is confirmed:

```sh
node --test tests/google-*.test.mjs tests/provider-*.test.mjs tests/saved-source-*.test.mjs
npm run check:privacy
```

The fictional Gmail and Google Calendar route regressions verify the initial save, repeat review as unchanged, and review after a provider edit as a conflict. Each case checks that the original saved copy and write count stay fixed. Simulated outages preserve the last successful check and prevent review creation. A retry clears the outage status.

The saved-source Daily Brief uses separately approved saved copies. Use it to confirm retention after pause or revoked authorization. The development intelligence model does not read provider data, so a Google preview cannot demonstrate a live suggestion workflow.

R22 remains partial until every applicable gate has evidence on the same candidate revision. A pass on fictional adapter responses or the local gateway cannot certify live authorization or hosted credential behavior.

## November 29 saved-source inventory checkpoint

Starting from `484199696bcf25466ba58604ed427932feee121e`, the signed-in route handler returned HTTP 400 when the isolated development account had Mac snapshots the R22 checkout's key could not decrypt. The saved Google Calendar event passed validation at version 1. Replaying the route with the isolated database records and a simulated development session returned HTTP 200 after the fix, with the original event and an explicit Mac snapshot availability notice. The probe made no snapshot writes or Google requests.

Fictional Gmail and Calendar lifecycle regressions confirm that provider edits produce a conflict, the inventory still shows the original, and pausing the connection leaves that original available. The signed-in UI regression checks the saved-items click and rendering. All 243 targeted tests and the repository privacy check passed. The combined inventory still rejects malformed rows and invalid app sessions.

The existing isolated development account passed signed-in Chromium display on port 5302. Live disposable-grant revocation and reconnect, and hosted credential acceptance, remain open.

### Saved-items integration handoff

The saved-items fix applies cleanly to integration base `d4637ce` as
`6af7b4d`. All 64 focused handler, UI, Google projection and sealed Mac
repository checks passed on this candidate.

On the source branch, isolated Chromium acceptance recorded in `819de52`
verified that the signed-in saved list returned HTTP 200 and displayed the
original “R22 Test Event Updated” once, with no “R22 Conflict Check” copy.
The run showed the Mac decryption notice and made no provider refresh or
save request. This candidate's local regression reused that isolated
browser evidence. Hosted OAuth and live grant acceptance remain separate
open R22 gates.

### Combined development candidate

On `689d3a6`, the saved-items fix, affected-connection authorization
rechecks, review invalidation and immediate reconnect control passed
together. All 226 focused Google, provider import, saved-source,
database restore and Brief layout checks passed. The integration base
already contained the corrected version-1 restore fixture and its
normalization assertion, which passed in the database-backed run.

Desktop and mobile Chromium passed with fictional provider responses.
Both displayed the original saved event after a renamed preview,
preserved it across grant loss and replacement authorization, and denied
saved records after app sign-out. The original signed-in isolated-project
acceptance remains recorded on the earlier source revision. Live Google
grant acceptance and hosted credential binding remain open.

Live Calendar evidence at `a317431` confirms the specific reconnect prompt on the revoked connection after the error classifier correction (`9f9ceec`). The retry returned no preview. Fresh consent and a new selected-source preview passed in the earlier isolated run. Live Gmail reconnect, pending-review invalidation, and hosted OAuth remain open.

### Isolated live Calendar revocation and reconnect

Worker checkpoint `cbe7d24` records that the isolated Calendar gateway
cleared an open review and preview after Google removed access. The
updated classifier showed the reconnect prompt. Fresh consent and a
fresh Calendar source selection restored the fictional event. Import
writes were disabled throughout. The worker carried this evidence
into its review candidate at `6749850`.

Google's revocation screen showed both Calendar and Gmail access for
the disposable connection. Before deliberate Gmail revocation, use a
separate disposable account without a Calendar grant for this app,
or an approved Gmail-only test client in a separate Google Cloud
project. Keep the existing Calendar test grants available for their
remaining checks. The R24-specific Gmail launcher and hosted OAuth
acceptance remain open.

### Fresh Gmail consent and hosted deferral

Worker checkpoint `7bdb71c` records that a newly authorized Gmail
test account returned without a saved source selection. After the
approved Inbox window was selected, a manual preview returned four
items and saved none. The older Gmail connection had separately
shown the reconnect prompt. This confirms fresh consent and read-only
preview. The worker record does not establish that the returned
items were all fictional.

The owner deferred hosted OAuth at worker checkpoint `40c2778`.
Resume after an isolated HTTPS origin and exact registered callback
are approved. Fictional-only Gmail acceptance and the combined R24
launcher check remain open.
