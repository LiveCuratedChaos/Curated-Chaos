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
