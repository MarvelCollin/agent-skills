# Checks

Every check names how to prove it by running something. Reading the code tells you where to look. The proof column tells you what counts. IDs are used in records and reports. Sources: OWASP API Security Top 10 (2023), OWASP ASVS 5, OWASP Top 10 (2025), CWE Top 25, Google SRE production readiness, AWS Well-Architected reliability, the twelve-factor app, and the published audit skills in `docs/research/backend-audit-2026-12-19.md`.

## auth: authentication

| ID | Check | Prove it |
|---|---|---|
| A1 | Auth is global or deny by default, and every route that skips it has a reason | Request every route in the map with no credentials. Anything other than 401 or a public route listed in `scope.md` is a finding |
| A2 | Passwords hashed with argon2id, scrypt or bcrypt | Create a user, read the stored hash from the local database |
| A3 | Tokens fully verified: signature, expiry, pinned algorithm | Send an expired token, a token signed with another key and an `alg: none` token |
| A4 | Sessions random, rotated on login, dead after logout and expiry | Reuse a session id after logout. Compare ids before and after login |
| A5 | Brute force limits on login, signup and reset | Burst wrong passwords until a 429 or lockout, record the count |
| A6 | Revoked or used state never accepted again (sessions, API keys, invites, reset codes) | Reuse a used reset code, a revoked key, an accepted invite |
| A7 | No default accounts or fallback secrets, fail closed when a secret is unset | Start the app with the secret unset |

## authz: authorization

| ID | Check | Prove it |
|---|---|---|
| Z1 | Object level: every id from the request is checked against owner or tenant | The same request as user A on user B's object. Save both responses |
| Z2 | Function level: admin and privileged routes checked on the server | Each admin route as a normal user |
| Z3 | Field level and mass assignment: the body cannot set role, owner, tenant, price, status | Send those fields and read the row back |
| Z4 | Tenant isolation in exports, search, caches, files and derived data | Export and search as user B, look for user A's data |
| Z5 | Authorization sees the same form of a value as the router (encoding, case, repeated params) | Encoded path, mixed case, duplicated parameter |
| Z6 | Foreign objects return 404, public ids are not guessable | Compare 403 against 404 for missing and foreign ids |
| Z7 | Row level security on every table when the client reaches the database directly | Query each table with the anon or user key |
| Z8 | Service calls carry the user's permissions, not the service's | Trace one call through and test it as a low user |

Also build the peer matrix: for each group of similar routes, the controls each one has. The route missing a control its peers have is the first lead.

## input: validation and injection

| ID | Check | Prove it |
|---|---|---|
| I1 | Schema validation at the boundary, body size limit, allowlists | Wrong types, extra fields, a body over the limit |
| I2 | Parameterized SQL, allowlisted identifiers (sort, column) | A boolean or time based probe on each dynamic part, never a destructive one |
| I3 | No shell built from input | A harmless probe that would change output (`;echo REACHED`) in a local run |
| I4 | No eval, template injection or unsafe deserialization | A harmless expression probe (`{{7*7}}`) |
| I5 | No path traversal | `../` in every file path parameter, reading a known local file |
| I6 | Uploads limited by type and size, stored outside the web root, never executed | Upload a wrong type, an oversized file, a script with an image name |
| I7 | No SSRF from user controlled hosts or schemes | Point the URL at a local canary server and watch it |
| I8 | No type juggling, prototype pollution or parameter pollution | `__proto__` keys, arrays where strings are expected |
| I9 | Webhooks and queue messages verified before use | A webhook with a wrong signature, a replayed one |
| I10 | Third party responses validated like user input | A stub returning malformed data |

## secrets: secrets, config and exposure

| ID | Check | Prove it |
|---|---|---|
| S1 | No secrets in code, config, git history or client bundles | gitleaks on the history, grep the built client. Name the key and file, never print the value |
| S2 | Config from the environment, validated at startup, safe defaults | Start with a missing or bad variable. It should refuse to start |
| S3 | Responses carry only needed fields | Read each response for hashes, tokens, internal flags |
| S4 | No debug mode, env dumps, stack traces or verbose errors outside development | Trigger an error in a production-like run |
| S5 | CORS, CSRF, cookie flags and security headers | Inspect headers, a cross-origin request, a state change without the CSRF token |
| S6 | No sensitive data in URLs | Read the access log after a sign in and a reset |
| S7 | Client IP and forwarded host headers not overridable by users | Send `X-Forwarded-For` and see whether rate limits or logs trust it |
| S8 | No forgotten API versions, debug routes or introspection | Request old versions, `/debug`, GraphQL introspection |

## data: database and queries

| ID | Check | Prove it |
|---|---|---|
| D1 | No N+1: query count does not grow with rows | Count queries on each list endpoint at 1 row and at 50 rows |
| D2 | Every query bounded and paginated (keyset on large tables), lean columns | Ask for page size 100000. Read the SQL log |
| D3 | Hot queries use an index, foreign keys indexed, constraints in the database | EXPLAIN (ANALYZE, BUFFERS) on the hot queries over the big seed |
| D4 | Migrations do not lock or rewrite large tables, expand then contract | Run the migration on the big seed and time the locks |
| D5 | Pool sized and query timeouts set | A slow query (`pg_sleep`) and many parallel requests |
| D6 | Money, time and ids use the right types | Read the schema, round trip a price and a timestamp across zones |
| D7 | The app's database user has least privilege | List its grants |
| D8 | Lock contention and deadlocks | Parallel writes on the same rows during the load test |

## concurrency: transactions, idempotency and races

| ID | Check | Prove it |
|---|---|---|
| C1 | Business operations atomic, roll back fully | Make the second write fail and read the state |
| C2 | Limited resources cannot be double booked (stock, seats, balance) | 20 parallel requests for the last unit, count the winners |
| C3 | Payments and orders idempotent | The same request twice with the same key, and a retry after a timeout |
| C4 | No job enqueued inside an uncommitted transaction | Roll back after enqueue and see whether the job runs |
| C5 | Multi-step flows cannot skip or replay steps | Call step 3 without step 2, replay a finished step |
| C6 | Shared state in workers synchronized | Parallel jobs on the same record |

## errors: errors, logging and observability

| ID | Check | Prove it |
|---|---|---|
| E1 | One error handler, one error shape, generic messages to clients | Trigger validation, not found, conflict and server errors, compare shapes |
| E2 | Fails closed: nothing proceeds after a failed check | Make a validation or auth dependency throw |
| E3 | A last resort handler for unhandled errors and rejections | Throw inside an async path |
| E4 | No empty catches or swallowed errors | Grep, then trigger one and look for a log line |
| L1 | Structured logs with request id, no secrets or personal data, log injection encoded | Sign in and read the log. Send a newline in a field |
| L2 | Security events logged (failed sign in, denied access) | Cause each and find the line |
| L3 | Audit log for sensitive actions | Change a role, delete data, find the record |
| O1 | Metrics, tracing and alerts on the golden signals | Find them in config and see one metric move |
| O2 | Liveness and readiness separate, readiness checks the database | Stop the database and call both |
| O3 | Error tracker with release and request id | Trigger an error and find it |

## resilience: limits, timeouts and background work

| ID | Check | Prove it |
|---|---|---|
| R1 | A timeout on every outbound client | Point a dependency at a server that never answers |
| R2 | Retries bounded with backoff and jitter | Make a dependency fail and count the attempts and gaps |
| R3 | Rate limits on expensive routes, shared across instances, 429 with Retry-After | Burst until 429 |
| R4 | Resource limits: payload, page size, query depth, upload size, paid quotas | Push each limit |
| R5 | Graceful degradation when a dependency fails | Stop it and use the app |
| R6 | Graceful shutdown | Send SIGTERM during requests and jobs |
| R7 | Slow work off the request path, nothing blocks the event loop | Time requests while a heavy one runs |
| R8 | Jobs idempotent, retried, dead lettered, queue depth visible | Fail a job three times, run one twice |
| R9 | Stateless processes | Two instances behind one URL, sessions still work |
| R10 | Emergency levers exist (kill switch, load shedding) | Find and flip one |
| R11 | Backups automated and a restore tested | Restore the latest local backup into a scratch database |

## performance: caching and load

| ID | Check | Prove it |
|---|---|---|
| P1 | Cache keys cannot mix users or tenants, TTL and invalidation defined | Two users hitting the same cached route |
| P2 | Stampede protection | Expire a hot key under load |
| P3 | p95 and p99 per route visible, slow query log on | Find them |
| P4 | Load test on the big seed: knee, p95, p99, error rate, first saturated resource | k6 or autocannon, open workload model, smoke then stress |
| P5 | No memory growth over time | A soak run with memory sampled |
| P6 | Capacity for the expected peak | Compare the knee with the stated peak |

## deps: dependencies, build and deploy

| ID | Check | Prove it |
|---|---|---|
| B1 | No known vulnerable versions that are reachable | The ecosystem's audit tool, then check reachability of each hit |
| B2 | No abandoned or confusable packages | Registry metadata, scoped names |
| B3 | Declared dependencies, dev and prod parity, separate build and run | A clean install and build from the lockfile |
| B4 | Containers run as non-root with limits | Inspect the image and compose files |
| B5 | Repeatable release with rollback | Read the pipeline, run the build twice |

## tests

| ID | Check | Prove it |
|---|---|---|
| T1 | Integration tests on the same database engine | Read the test setup |
| T2 | An authorization matrix test that expects denial | Run it, or note its absence as a finding |
| T3 | Query count tests on list endpoints | Same |
| T4 | Changed code has coverage | Coverage report on the touched files |
| T5 | Property or mutation tests for critical logic (money, stock) | Same |
