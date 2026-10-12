# PHVR-UI-004 — Security and QA preservation

## Blocking incident

The agent ran `flutter test --no-pub --reporter expanded` before recognizing that the repository's full offline gate requires `--exclude-tags=live_backend`. The default discovery selected `auth_profile_e2e_test.dart`, `assessment_e2e_test.dart`, and `home_edukasi_news_e2e_test.dart` against loopback BE-001. This was an execution error, not an authorized expansion of QA scope.

The auth suite created a new timestamp-named synthetic E2E account, user ID **4**, at **2026-10-12 12:05:12** in the database timestamp convention. It also exercised auth/profile operations. No real learner identity or production database was used.

Read-only table fingerprints found these changes in BE-001:

| Table | Before rows | After rows |
|---|---:|---:|
| users | 3 | 4 |
| user_profiles | 3 | 4 |
| user_preferences | 3 | 4 |
| audit_logs | 12 | 15 |
| password_reset_tokens | 0 | 1 |
| personal_access_tokens | 1 | 3 |
| sqlite_sequence | 24 | 24 (values changed) |

Additional token records **39 and 40** belong to new user **4**. Existing token **33**, owner **3**, predates this task and was preserved. Tokens are not printed or exported. Ordinary browser QA tokens are separately logged out; the E2E token records require PM/Agent-D disposition. **Zero active tokens is not claimed.**

All other BE-001 tables, including assessment attempts, answers, immutable snapshots, learner progress and VR learning records, retain their before hashes. **All BE-006 table hashes remain unchanged.** The learning-data restriction was preserved, but broader environment preservation failed. No database reset, direct edit, cleanup deletion, fixture preparation, Web assessment submission or Web VR session creation was performed.

## Action required

PM/Agent D should decide how to quarantine/revoke the two E2E tokens and dispose of the additional synthetic account/auth records. This task does not delete records or roll back the database; doing so could damage unrelated QA evidence. Read-only counts/hashes and record IDs are in `evidence/ui-004/preservation-incident.json` and `incident-record-metadata.json`.

## Browser and source controls

- Browser QA uses BE-001 DPAPI helper credentials only in memory. Request evidence retains method/path/port/status; whitelisted metadata never includes answer keys, credentials or bearer values.
- A test-browser request guard rejects API origins other than localhost:8000 and learning POSTs; only login/logout are permitted. It does not substitute responses. This guard applies to the browser runner, **not** the mistakenly selected Dart E2E suite.
- Synthetic visual capture uses a separate entrypoint/profile/origin, an explicit compile flag, a visible banner and a transport that rejects unexpected requests. It has no credentials and blocks all real API traffic.
- The ordinary compiled JS is checked for fixture markers, and protected source/assets are compared with the base. No API target override, proxy, CORS change, certificate bypass or backend configuration change.
- No shared Dart or Android source edits are delivered. No production interaction or deployment.
- No private push or remote SHA equality claim because the QA-preservation gate failed.
