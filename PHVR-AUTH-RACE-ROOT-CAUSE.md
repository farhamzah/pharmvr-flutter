# Authentication race — root cause and correction

## Original call chain

`AuthNotifier` -> `AuthRepository` -> `AuthDataSource` -> shared `dioProvider`; learner journey/readiness requests use the same Dio. The previous interceptor attempted token fallback from secure storage and expired authentication for every non-login 401. Logout awaited the server and storage before clearing local state. A delayed readiness 401 therefore had no identity marker and could overwrite intentional logout or a newer login.

Additional stale-data paths existed after transport: profile copyWith(null) retained its old user, imperative providers could publish after await, cache invalidation covered only a few screens, and certificate raw-HTTP fallback could retry with stored credentials after the originating session closed.

## Lifecycle contract

1. Every identity transition increments a monotonically increasing in-memory session generation and clears account-owned presentation state.
2. Shared Dio tags outgoing requests with generation and whether an authentication token was attached. Tags contain no token.
3. Explicit logout pins its original token and generation for the revocation request, while closing local authentication synchronously. Its response cannot expire another session.
4. Stale successful and failed responses are cancelled with a safe message and no response payload. Current authenticated 401 expires the matching generation, including endpoints that accept 401 via validateStatus. Anonymous and explicit-logout 401 do not mislabel closed state.
5. Login, restoration and persistent writes are generation-checked. Token deletion/save and Google cleanup are serialized; a previous cleanup cannot delete a newer saved token. Startup restoration cannot run again after explicit close.
6. Provider invalidation uses reload semantics. AsyncValue may internally retain previous data while reloading, but current consumers render loading rather than that data. Saved-news consumers explicitly use asData. SessionTask checks provider lifetime and identity before imperative async publication.
7. Android router enforces protected navigation; Web keeps its existing auth gate. Web session caches reset through shared ownership without editing Web presentation.
8. Certificate retries, external WebXR handoff and VR polling check the captured session identity. Backend launch/session authority is preserved.

## Account-owned state

Reset covers dashboard, education/modules, journey, reports/certificates, assessment attempts/intro/readiness, profile/edit, news/details/bookmarks, VR readiness/connections/current session/AI, AI chat and Student Web current/snapshot sessions. Saved bookmarks use a per-user key; legacy device-wide bookmarks are not assigned to any account because ownership cannot be established.

## Startup finding

Adding auth-aware routing made a preexisting Splash initState call mutate an observed provider while widgets were building. Actual emulator login remained loading. Splash now schedules restoration after the initial frame, and the ordinary startup widget test checks settled unauthenticated routing and absence of an exception.

## Boundaries

No HTTP 401 is converted into authorization success. Current-session 401 still closes access. No backend token validation, scoring, assessment model, official evidence, readiness interpretation or Student Web Start/Resume logic was weakened. A stale request may already have reached the server; this fix prevents stale client state publication, not retroactive cancellation of server-side work.
