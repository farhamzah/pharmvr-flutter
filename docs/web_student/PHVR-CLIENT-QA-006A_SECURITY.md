# Security and environment preservation

PHVR-CLIENT-QA-006A · AGENT-C · 2026-10-11.

Credentials were obtained only through `E:/PharmVR-QA/PHVR-QA-BE-006/scripts/Get-QACredential.ps1`, selectors `web` and `foreign`, into process memory. They entered the ordinary login UI and were never printed by the harness, placed in command arguments, written to a credential file, or captured in screenshots. No BE-001 credential was used for BE-006.

The runtime guard continued real requests without substituting responses. It rejected API destinations outside loopback port 8001 and disallowed mutating endpoints other than login/logout. Both guard counters remained zero. No POST /start, POST /submit, answer submission, VR session or official learning evidence was created. A foreign GET used the previously server-selected owner ID solely for the authorized 404 probe.

## BE-006 preservation

[Before](evidence/client-qa-006a/data-before.json), [after](evidence/client-qa-006a/data-after.json), and [comparison](evidence/client-qa-006a/data-preservation.json) contain table counts and hashes, not row contents.

| Record | Before → after | Hash |
|---|---|---|
| Assessment attempt | 1 → 1 | identical |
| Answer | 1 → 1 | identical |
| Immutable snapshot | 1 → 1 | identical |
| Progress | 1 → 1 | identical |
| VR sessions / stage results / handoffs | 0 → 0 | identical |
| Active auth tokens | 0 → 0 | empty after ordinary logout |

Of 59 table fingerprints, only `sqlite_sequence` changed because two temporary authentication tokens were allocated and subsequently revoked. Learning tables, users, content, snapshots, audit logs and all other tables stayed identical. Both revoked tokens returned 401 when reused. The backend remained healthy after QA.

## Protected BE-001

[Preservation result](evidence/client-qa-006a/be001-preservation.json) confirms identical database bytes, all 59 table count/hash pairs, all 9,831 app/runtime files, 16 support scripts, protected credential/key/identity/process files, and accepted repository state. BE-001 had **one pre-existing manual-session token** at the start; it remained one at the end. The zero-token completion requirement applies to this task's BE-006 identities; AGENT-C did not revoke or mutate the unrelated manual BE-001 session.

No database reset, migration, direct database edit, one-time fixture preparation or synthetic-result creation was performed. Fingerprint reads used SQLite query-only transactions. Neither backend listener was altered.

## Evidence and backup boundary

Request logs contain only method, path, port and status; response summaries use selected non-sensitive fields. No credentials, bearer headers, answer keys, response bodies, browser-storage dumps or private profile files are delivered. PNGs are captured directly from Chrome without modification. The task Chrome profile was removed after logout, and the preview server stopped.

Security preflight checks outgoing documentation/evidence against both BE-006 DPAPI credentials in memory, secret/token signatures, and production-fixture markers. The disposable QA build is excluded from Git; the restored source file hash equals the accepted file. The only eligible backup is reviewed documentation/evidence on `codex/phvr-client-qa-006a-web-live` at the verified private Flutter origin. See `evidence/client-qa-006a/security-preflight.json` for the final checks.

No product-source override, deployment artifact, main/master update, merge, force push or deployment is authorized by this documentation backup. Exact local/remote SHA equality is recorded in the final delivery receipt.
