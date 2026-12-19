# Safety

## Targets

- The default target is a local build of code the user owns, on the user's machine or their own staging, with a local or throwaway database.
- Production and third party systems are never written to, load tested, probed for injection or fuzzed. A remote host the user says they own may get read-only checks (headers, TLS, public routes, version banners) at one request per second at most.
- A live URL in an old app can change data on a plain GET. Hit only fixed URLs whose handler you read and that do not write.

## Data

- Back up the local database before the first request that writes, and note the backup path in `scope.md`. Restore it after destructive tests.
- Use test accounts made for the audit. Never use real customers' accounts, even locally.
- Mail, payment and push providers point at mocks or sandboxes during the audit. Never send a real email, charge a real card or send a real push. Note any real credential you had to swap out and restore it afterwards.
- Evidence holds no production data and no secrets. Redact tokens in HTTP captures. Name a leaked key and its file, never its value.

## Probes

- Injection probes are boolean, time based or canary based, never destructive (no `DROP`, no `rm`, no writes outside the test data).
- SSRF probes point at a local canary server, never at cloud metadata endpoints on a real host.
- Load and race tests run against the local build only, with the machine's limits in mind. Stop anything that slows the machine for other work.

## Stop and ask

- Before anything that would touch a production system, real money, real users or data outside the test seed.
- When a finding shows that production is already compromised or leaking: stop, tell the user at once, and do not test it further.
