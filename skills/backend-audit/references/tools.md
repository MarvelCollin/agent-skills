# Tools

Use what the project already has first, then these. Save every run's output in `baseline/` or the evidence folder. Install a missing tool only with the user's consent, and record a tool that could not run in `baseline/not-run.txt`.

## Static

| Purpose | Tools |
|---|---|
| Code patterns | `semgrep --config auto --metrics=off`, plus `p/owasp-top-ten` and the framework's ruleset. CodeQL when the build allows it |
| Secrets in history | `gitleaks detect --redact` (or `trufflehog git file://.`) |
| Dependencies | `npm audit --omit=dev`, `pnpm audit`, `pip-audit`, `composer audit`, `bundle audit`, `govulncheck ./...`, `cargo audit`, `dotnet list package --vulnerable` |
| Containers | `trivy fs .` and `trivy image <image>` |
| Migrations | the ORM's own lint, or read each migration for full table rewrites and missing `CONCURRENTLY` |

Zero hits means check the tool scanned the right files, not that the code is clean.

## Running

| Purpose | How |
|---|---|
| Requests as each principal | `curl -sS -D - -o body.json -H "Authorization: Bearer $TOKEN_A"`, or a small script with the test client. Save request and response per principal |
| Parallel requests | `xargs -P 20`, `Promise.all` in a node script, or `k6` with many virtual users for one iteration |
| Query logging | Postgres `log_statement=all` and `log_min_duration_statement=0` on the local database, MySQL `general_log`, or the ORM's query log (Prisma `log: ['query']`, Django `connection.queries`, Laravel `DB::listen`, SQLAlchemy `echo=True`, ActiveRecord logger) |
| Query count per request | Count the log lines between two request markers, at 1 row and at 50 rows |
| Query plans | `EXPLAIN (ANALYZE, BUFFERS)` on Postgres, `EXPLAIN ANALYZE` on MySQL 8, over the big seed |
| Slow dependency | A local server that sleeps forever (`node -e "require('http').createServer(()=>{}).listen(9999)"`) and the client pointed at it |
| Load | `k6 run` with an open model (`constant-arrival-rate`), or `autocannon`. Smoke, then a stepped stress to find the knee. Record p95, p99, error rate and CPU, memory, pool and database load |
| Soak | The same load at a steady rate for 30 minutes with memory sampled |

## Stack notes

Start from the framework's own security guide, then look here first:

- **Express, Fastify, Nest**: middleware order (auth after the route), `req.body` spread into ORM calls, missing `helmet`, error handlers that leak stacks, unhandled promise rejections.
- **Next.js and server actions**: actions and route handlers are public endpoints, every one needs its own auth and ownership check. Secrets in client components.
- **Django and DRF**: `fields = '__all__'` serializers, querysets not filtered by user, `DEBUG = True`, `select_related` missing.
- **Laravel**: `$guarded = []`, policies not registered, raw queries, N+1 without `with()`.
- **Rails**: `permit!`, missing `includes`, `find` without scope.
- **Spring**: missing method security, `@RequestBody` binding entities directly, open actuator endpoints.
- **Go**: no context timeouts on clients, goroutines without bounds, SQL built with `fmt.Sprintf`.
- **Supabase and Firebase**: row level security off or permissive, service keys in the client, storage buckets public.
- **Legacy PHP**: GET links that change data, `mysql_*` string queries, `extract($_REQUEST)`, includes from input.
