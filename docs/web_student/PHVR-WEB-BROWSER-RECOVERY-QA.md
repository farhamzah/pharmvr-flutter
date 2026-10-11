# Browser recovery and account isolation

PHVR-CLIENT-QA-006A · Chrome 154.0.8037.98 · fresh isolated profile.

| Case | Observed outcome |
|---|---|
| Open from ordinary UI | Assessments → Hygiene pretest → Lihat Hasil; Intro and result 200 |
| Return and reopen | Kembali ke Assessment returned to the Intro; Lihat Hasil reopened the protected saved-result route |
| Completed-pretest module entry | Kembali ke Journey → Hygiene module → Pre-test details → Lihat Hasil; backend-authorized reads renewed |
| Refresh on result | Route retained; auth/me, Intro, and result reread; 100/100 and 2 seconds rendered |
| Browser Back | Returned to Intro with Lihat Hasil |
| Browser Forward | Returned to saved result with fresh Intro/result authorization |
| New Chrome process | Previous task Chrome PIDs stopped, same profile retained, new PID 65376 launched at about:blank, then protected result opened |
| Cold restoration | GET auth/me 200, Intro 200, result 200, each with normal OPTIONS 204; no login/attempt ID injection |
| Explicit owner logout | POST logout 200; protected content removed; sign-in shown |
| Protected result after logout | Existing result URL displayed login, no result or stale score |
| Foreign login on protected result | Intro 200 with discovery null; empty result state, no owner result GET from the application |
| Foreign Intro | No attempt started, no Lihat Hasil, explicit no saved result |
| Authorized negative probe | Foreign GET of the owner ID previously observed in the server response returned 404 |
| Final unauthenticated Intro | 401, browser CORS response readable |
| Revoked tokens | Reuse of both temporary bearer tokens against auth/me returned 401 |

Evidence: [refresh/back/forward and module reopening](evidence/client-qa-006a/browser/06-owner-before-restart.json), [cold process identities](evidence/client-qa-006a/cold-browser.json), [fresh cold requests](evidence/client-qa-006a/browser/07-owner-cold-restoration.json), [logout/foreign/final probes](evidence/client-qa-006a/browser/10-cold-foreign-final.json), [revocation statuses](evidence/client-qa-006a/browser/token-revocation.json).

The result route contains module/type and `saved=true`, with no attempt ID. On restoration, the shared provider rediscovers the current account's final reference and reauthorizes the result. The foreign probe's owner ID was retained only by the QA runner from an observed backend response; it was not inserted into Flutter routes or source.

Logout can leave the protected path in the address bar while the authentication gate renders the empty login form. The evidence records this exact route behavior; it does not claim a mandatory redirect to `#/login`. No protected cached result remained visible. Network loading states resolved to data or explicit empty states; no permanent spinner remained in the completed cases.

The initial JavaScript history acknowledgment stalled the runner. It was replaced with Chrome's browser-history navigation command and bounded protocol waits. Recovery was repeated, and the successful repetition is used for acceptance. An interrupted metadata-body read from a rapid early refresh is counted in the earlier phase log. It did not change backend data, and subsequent complete Intro/result pairs are recorded.

Profile logout was clicked through the ordinary rendered control without recording the profile's email. Screenshots were taken after logout. No new attempt, answer submission, VR session, or learning evidence was created.
