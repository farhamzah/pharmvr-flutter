# UI-004A security and QA preservation

**BE-001 authenticated QA remains ON HOLD. BE-006 live QA is not authorized.** BE-007 containment is accepted historical coordination, not permission to access incident account 4 or reuse any token.

## Controls applied

- New worktree from exact QA-008; original UI-004 status and 129 hashes preserved.
- All accepted safety files retained; inherited live flags cleared and no live approval supplied.
- Direct test transport blocked by accepted `flutter_test_config.dart`; guarded live entrypoints skip before setup or credentials.
- Browser fixture providers use synthetic identity and in-memory transport. An independent Chrome request interceptor allows only GET/HEAD local static assets on port 5275. Backend paths, both protected QA ports and external hosts are denied before dispatch.
- No BE-001/BE-006 credential helper, user table, token store, database, authentication endpoint, start/submit endpoint or VR session endpoint was accessed.
- No response substitution was used against Laravel. The intentionally separate fixture is labeled as deterministic on screen and in every evidence record.
- Production build uses ordinary `lib/main_web.dart` with no QA define. Its JS is scanned for synthetic identity/banner/transport markers; none are present. Fixture JS is not included in the portable delivery ZIP or proposed for deployment.
- Original logo/hero bytes and protected source files are verified against the accepted Git object. API configuration is unchanged; no port 8001 override is introduced.

## Network observations

Chrome observed attempts to load the existing Google sign-in `/gsi/client` and fallback Roboto font. They were blocked before leaving the browser. No application backend request was attempted. Received application responses were exclusively static files on localhost 5275. The existing shared startup integration is read-only and remains a future owner decision; it was not silently disabled in production source.

## Preflight and backup

`security-preflight.json` records the explicit changed-path list, scope and secret-pattern scan. The report does not contain credential/token values or answer keys. Historical UI-004 artifacts are marked historical; credential-capable historical runners were excluded from this integration.

GitHub connector access returned 404 for this private repository. A read-only GitHub metadata check using the existing local Git credential helper in memory confirmed `farhamzah/pharmvr-flutter`, `private=true`, `visibility=private`. Credentials were not printed or written. `private-origin.json` contains only repository metadata.

Only the isolated task branch is eligible for push after passing gates. `DELIVERY.json` in the portable ZIP records the final live `git ls-remote` equality check. No main/master push, force push, merge, deployment, database operation or backend modification is authorized or performed.

## Remaining assurance limits

No new database row/fingerprint audit was performed under the hold. The task avoids database access entirely and proves no task backend execution through the offline/fixture boundary. This does not replace Agent D's containment report. Actual screen-reader acceptance and new authenticated Laravel acceptance remain outside this task's completed evidence.
