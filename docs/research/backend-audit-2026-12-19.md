# Evidence base for a `backend-audit` skill

Research date: 2026-12-19. Read only. Every claim below comes from a file or page opened on that date (list in section 5). Star counts come from the GitHub API on 2026-12-19.

Short codes used in this file:

| Code | Source |
|------|--------|
| OB | Our old `backend` skill, `C:/Projects/agent-skills` at commit af64645 (SKILL.md, references/review.md, checklist.md, build-rules.md, load-testing.md) |
| OS | Our old `security` skill at af64645 (SKILL.md, validation.md, reporting.md, code-review.md, finding template) |
| OC | Our old `checkprod` skill at af64645 (SKILL.md, checklist.md BE1 to BE20) |
| CF | cloudflare/security-audit-skill, upstream `skills/security-audit` (unit review, diff review, second check, entry-point pass, six-phase audit) |
| CFL | The local copy at `~/.claude-insiders/skills/security-audit` (older six-phase only version, tracked in MarvelCollin/claude-config at 47bf3b4) |
| CCSR | anthropics/claude-code-security-review (`/security-review` command, `findings_filter.py`) |
| TOB-FP | trailofbits/skills `fp-check` (+ gate-reviews.md, false-positive-patterns.md) |
| TOB-VA | trailofbits/skills `variant-analysis` |
| TOB-SA | trailofbits/skills `static-analysis` (`semgrep`, `codeql`) |
| TOB-DR | trailofbits/skills `differential-review` |
| TOB-PB | trailofbits/skills `patching-bugs` with `reproduce-bug`, `validate-bug`, `prove-patch` |
| TOB-PPV | trailofbits/skills `post-patch-validation` |
| TOB-SE | trailofbits/skills `sharp-edges` |
| TOB-SC | trailofbits/skills `supply-chain-risk-auditor` |
| TOB-CM | trailofbits/skills `code-maturity-assessor` |
| TOB-AC | trailofbits/skills `audit-context-building` |
| OAI | openai/skills `security-best-practices` (also mirrored in trailofbits/skills-curated as `openai-security-best-practices`), plus `security-threat-model` |
| SP | obra/superpowers `requesting-code-review` (code-reviewer.md), `subagent-driven-development/re-review-prompt.md`, `verification-before-completion` |
| MP | mattpocock/skills `engineering/code-review` |
| JA | Jeffallan/claude-skills `security-reviewer`, `database-optimizer`, `sre-engineer`, `code-reviewer` |
| AR | alirezarezvani/claude-skills `cs-backend-review`, `senior-backend`, `security-pen-testing`, `adversarial-reviewer`, `performance-profiler` |
| OWA | agamm/claude-code-owasp `owasp-security` |
| VS | BehiSecc/VibeSec-Skill |
| CUR | PatrickJS/awesome-cursorrules `rules/security-devsecops-ssdls-appsec.mdc` |
| ASVS | OWASP ASVS 5.0 (chapters V2, V4, V8, V15, V16 opened, chapter list opened) |
| API | OWASP API Security Top 10 2023 |
| T10 | OWASP Top 10:2025 |
| CWE | CWE Top 25 2026 (and 2025 archive) |
| SRE | Google SRE book, PRR chapter and launch checklist |
| AWS | AWS Well-Architected reliability pillar (overview, REL04, REL05) |
| 12F | The Twelve-Factor App |

---

## 1. Comparison table

### 1a. Identity, workflow and scope

| Skill | Repo, stars, license | Workflow steps | Areas covered (from the files read) |
|-------|----------------------|----------------|-------------------------------------|
| CF security-audit (upstream) | github.com/cloudflare/security-audit-skill, 88,820, MIT | `advise.cjs` reads the repo and prints a plan with agent count and hours. Default full audit: unit review (one read-only reviewer per about 12 files), second check (verifier per 10 findings), cross-unit pass rounds 1 and 2, plus optional lifecycle pass, entry-point pass, variant search, chain step, history lens, dependency check with reachability. Diff review mode for one change. Six-phase audit only when reproduced findings or a coverage ledger are required | Web protocol and auth, data isolation and lifecycle, resource exhaustion, cloud and deployment, supply chain, protocols and messaging, AI and LLM, client side, framework security defaults (CSRF, debug mode, cookie flags, CORS, admin, host checks) |
| CFL security-audit (local, older) | Same upstream, local copy at 47bf3b4 | Six phases: reconnaissance with a deterministic coverage ledger, coverage-led hunting waves with coverage critics, independent candidate validation, `findings.json` checked by `validate-findings.cjs` and `validate-coverage-ledger.cjs`, fresh-eyes record verification, target-neutral report. Profiles quick, standard, deep. Agent budget rules | Same attack-class companions as upstream (13 companion files) |
| CCSR claude-code-security-review | github.com/anthropics/claude-code-security-review, 7,403, MIT | 3 steps: one sub-task finds vulnerabilities in the diff, one parallel sub-task per finding filters false positives, drop anything under confidence 8. GitHub Action adds a regex hard-exclusion filter (`findings_filter.py`) then a Claude filter | Injection (SQL, command, XXE, template, NoSQL, path traversal), authn and authz bypass, session and JWT, crypto and hardcoded secrets, deserialization and eval, XSS, data exposure (sensitive logging, PII, API leakage, debug info). Excludes DoS, rate limiting, resource exhaustion, memory and fd leaks, outdated dependencies, missing audit logs |
| TOB-FP fp-check | github.com/trailofbits/skills, 9,040, CC-BY-SA-4.0 | Step 0 restate the claim, threat model and bug class. Route standard (linear checklist) or deep (task-tracked phases with agents). Six gate reviews. Batch triage then exploit-chain check | Verification only, any bug class (class-specific references) |
| TOB-VA variant-analysis | same repo | Understand root cause, write exact-match pattern that hits the known bug, generalize one element at a time, stop when over half the matches are noise, triage, write a CI rule | Any root cause, Semgrep and CodeQL query templates per language |
| TOB-SA semgrep, codeql | same repo | Detect languages, pick rulesets (third-party rules required), user approves the plan, `run-scans.sh` builds every command, merge to SARIF. CodeQL: build database, check database quality, explicit `.qls` suite, data extensions for project sources and sinks | SAST for Python, JS/TS, Go, Java, C/C++, C#, Ruby, Swift |
| TOB-DR differential-review | same repo | Triage by risk, code analysis, test coverage of changed code, blast radius by counting callers, deep context with git blame, adversarial modeling, report file | Auth, crypto, value transfer, external calls, validation removal, regressions |
| TOB-PB patching-bugs | same repo | Preflight (clean tree, baseline SHA, build), normalize one `finding.json`, fresh `reproduce-bug` agent, different fresh `validate-bug` agent, up to 3 `implement-patch` attempts, fresh `prove-patch` agent per attempt, regression hunt on `baseline..patch`, HTML report | One named bug at a time |
| TOB-PPV post-patch-validation | same repo | Pin base and patched refs, scaffold a plan, fill checks, `validate-plan`, `run`, report `result.json` | Exploit, variants of the root cause, behavior preservation, regressions, newly introduced security failures |
| TOB-SE sharp-edges | same repo | Surface identification, edge-case probing, threat modeling, validate findings | Dangerous defaults (timeout 0, empty key, null skips validation), algorithm selection (JWT `alg: none`), misuse-prone APIs and config |
| TOB-SC supply-chain-risk-auditor | same repo | Confirm manifests, scripts collect measurements, the agent judges | Direct dependency risk (maintainers, downloads, staleness, CVE history) plus advisory sweep of the lockfile |
| TOB-CM code-maturity-assessor | same repo | Discovery, analysis, report | 9 maturity categories, rated 0 to 4 with file:line evidence required |
| TOB-AC audit-context-building | same repo | Build understanding before hunting, one subagent per function, dossier of assumptions and open questions | Context only, no verdicts |
| OAI security-best-practices | github.com/openai/skills, 30,475, no license field | Identify all languages and frameworks, load matching reference files, then write secure code, passively flag, or write a report and fix one finding at a time | Framework references for Express, Next.js, Django, FastAPI, Flask, Go general backend. Advice on non-incrementing public IDs, care with TLS and secure-cookie findings on dev setups |
| SP requesting-code-review, re-review, verification | github.com/obra/superpowers, 340,518, MIT | Reviewer gets base and head SHA, plan, read-only checkout, no sub-agents. Re-review after each fix round verdicts every finding ADDRESSED or NOT ADDRESSED and checks only the fix diff. Verification gate: identify the proving command, run it fresh, read output, then claim | Plan alignment, code quality, architecture, security, testing, production readiness (migrations, backward compatibility) |
| MP code-review | github.com/mattpocock/skills, 352,197, MIT | Pin a fixed point, find the spec and standards files, run Standards and Spec sub-agents in parallel, report both axes separately | Repo standards plus a Fowler smell baseline, spec compliance. No backend specific checks |
| JA security-reviewer, database-optimizer, sre-engineer, code-reviewer | github.com/Jeffallan/claude-skills, 12,746, MIT | Security: scope with written authorization, scan (semgrep, bandit, gitleaks, npm audit, trivy), manual review, test and classify with CVSS, report. DB: baseline with `EXPLAIN ANALYZE`, find bottlenecks, design, apply one change at a time, re-run `EXPLAIN ANALYZE`. SRE: assess, define SLOs, monitoring, toil, chaos tests with RTO and RPO | Auth, input handling, crypto, secrets, dependencies, infra. Slow queries, indexes, lock contention, config tuning. SLOs, golden signals, error budgets, incident response. N+1 and injection in code review |
| AR cs-backend-review, senior-backend, security-pen-testing, adversarial-reviewer, performance-profiler | github.com/alirezarezvani/claude-skills, 31,418, MIT | Backend review: 7 forcing questions (QPS and read/write ratio, tenancy, sync vs async, data sensitivity, pattern, RPO and RTO, SLO), profile picker script, fork into specialists. Pen test: OWASP Top 10:2025 audit, SAST, dependency and secret scans, report. Adversarial: three personas, each must find at least one issue, promote issues found by 2 personas. Profiler: baseline, profile, fix, measure again | Architecture fit, SLOs, API contract, schema and migrations, observability. OWASP 2025 categories including fail-open and partial transactions. Unvalidated input, inconsistent state, concurrency, swallowed errors, resource leaks, external call failure, runs twice. CPU, memory, EXPLAIN, N+1, k6 |
| OWA owasp-security | github.com/agamm/claude-code-owasp, 524, MIT | Map entry points and trust boundaries, load references, sweep, triage every candidate with 4 questions, report | OWASP Top 10:2025, ASVS 5.0 L1 and L2 key requirements, LLM and agentic risks |
| VS VibeSec | github.com/BehiSecc/VibeSec-Skill, 1,462, Apache-2.0 | Audit mode: map entry points, read matching references, trace input to sink and check existing defenses, report only verified exploitable findings | Data-layer authorization, 404 over 403, non-guessable IDs, fail closed, server-side secrets, mass assignment allowlists, parameterized queries, server-side validation, opaque errors, baseline headers |
| CUR DevSecOps rule | github.com/PatrickJS/awesome-cursorrules, 41,255, CC0-1.0 | Always-applied rule, no workflow | Secrets, logging, input validation, parameterized queries, least privilege DB user, dependency approval, SAST, SCA, secret scanning, IaC scanning, DAST in CI |
| OB backend (ours) | local, af64645 | Modes build, design, review, diff review, checklist, load, topic. Review: map the system, scan (`backend-scan`, `db-lint`), walk 13 areas, measure (query counts, EXPLAIN, top queries, smoke load), confirm with 5 gates, score. Checklist: stress test first, grade with proof, fix in bottleneck order, rerun the same stress test | B1 to B18: authn, authz per object and field, validation and output shape, N+1, bounded queries, indexes and constraints, transactions and idempotency, timeouts, retries, limits, structured logs, metrics and health, errors, background jobs, config and shutdown, money and time types, tests, secrets kept off the client, server decides, RLS and buckets. Plus caching, realtime, distributed systems, migrations, load testing |
| OS security (ours) | local, af64645 | Scope (scope file first), recon, test by class, validate with 6 gates, report. Dev mode runs straight through on a local build | Injection, broken auth and access, SSRF and server side, client side, session, business logic, config, secrets, client exposure, tampering, data storage (RLS, buckets), API, LLM |
| OC checkprod (ours) | local, af64645 | Settle target, detect stack, static scan, live URL check, dependency and secret history audits, browser checks, grade 40 items with proof, report, fix mode | BE1 to BE20: keys hidden, RLS, IDOR, git history secrets, admin routes, user isolation, rate limits, buckets, validation, unauthenticated routes, SQL injection, sensitive logs, field tampering, uploads, server logic, trimmed responses, sessions, dependency scan, record access, production config |

### 1b. Finding method, proof, scoring, report, fixing, safety

| Skill | How it finds issues | How it proves findings and filters false positives | Severity and scoring | Report format | Fixes, and how fixes are verified | Safety rules |
|-------|--------------------|-----------------------------------------------------|----------------------|---------------|-----------------------------------|--------------|
| CF upstream | Read-only reviewers per unit, `plan-units.cjs`, entry-point inventory with a control matrix and outliers (`missing`, `only`, `form`), lifecycle inventory, OSV advisories with reachability decision, git history of past security fixes | Candidate rules: keep only with attacker, controlled input, path with file and line per step, missing control, result for an asset. Drop only for a cited reason. Second check writes `input_controller`, `before`, `gain`, `blast_radius`, `preconditions` before a verdict of confirmed, primitive, refuted, not-security or unclear. README says default audit runs no code, so findings are strong leads, not proof | Scale given to verifier, severity from gain, blast radius and preconditions | One report, one findings file, one baseline for later diff reviews | Does not modify target source. Describes fixes | Recommends a disposable container or VM. Target code only in an OS sandbox (no network, empty env, read-only target, resource limits). Offline toolchain settings. Asks before network steps and before starting agents |
| CFL local six-phase | Coverage ledger units (surface, boundary, subsystem, attack class), hunters per unit, post-wave and final-clean coverage critics | `confirmed` needs a bounded local observed result in the sandbox, otherwise `needs_validation` with exact blockers and a validation plan, or `rejected` with a reason. Fresh verifier that did not hunt reproduces independently. Phase 5 fresh verifier per final record. Validators check JSON schema and ledger | Only confirmed gets severity. Overall severity cannot exceed demonstrated impact. Anchors for critical, high, medium, low, informational | `REPORT.md`, `FINDINGS-DETAIL.md`, `NEEDS-VALIDATION.md`, `findings.json`, `coverage-ledger.json` | Smallest effective source fix described with a regression case. Does not modify source | Same sandbox rules. Dummy principals. No deployed endpoints, no availability tests on live processes, stop at minimum effect |
| CCSR | Diff plus repo context, data flow tracing in a sub-task | Explicitly read only: "You do not need to run commands to reproduce the vulnerability". Parallel FP sub-task per finding with hard exclusions and precedents, drop under confidence 8. Action adds regex exclusions | High, medium, low plus confidence 1 to 10 | Markdown per vuln: file, line, severity, category, description, exploit scenario, recommendation | No fixes | Read-only tools only |
| TOB-FP | n/a (verification only) | Restate claim, trace full validation chain, 13-item false-positive checklist, six gates (process, reachability, real impact, PoC validation, math bounds, environment). Any failed gate gives FALSE POSITIVE with the evidence | TRUE or FALSE POSITIVE per bug with reason | Counts plus TP and FP lists | n/a | n/a |
| TOB-VA | Semgrep and CodeQL from an exact match upward | Exact match must hit the known bug first. Generalize one element at a time and read every match | Severity attached in triage | Variant report including failed patterns and a CI rule | CI rule prevents regression | n/a |
| TOB-SA | Semgrep with official plus third-party rules, CodeQL with data extensions | Report what did not run. Zero findings needs investigation (bad extraction, missing models, suite filters). DB quality check script | From rulesets | Merged SARIF, `scans.json` with failed and skipped | n/a | `--metrics=off` always. User approves scan plan |
| TOB-DR | git diff, git blame, caller counts, test coverage of changed lines | Every finding backed by history, lines and an attack scenario. States coverage limits and confidence | HIGH, MEDIUM, LOW risk by trigger | Markdown report file | n/a | n/a |
| TOB-PB | n/a (one named bug) | Reproduce on unchanged baseline with raw stdout, stderr, exit status and timing. PoC prints `PATCH_REACHED` before the assertion. A different fresh agent reruns the unchanged package without the reproducer's transcript and may not repair the PoC | n/a | `report.html` always, `maintainer-report.html` only for a proven patch | Up to 3 patch attempts. Fresh prover: representatives fail on baseline and pass on patch, controls pass on both, revert to baseline must fail again, project checks, regression hunt on the patch range. Missing receipt is INCONCLUSIVE | Local only, never push, open a PR or file an issue |
| TOB-PPV | n/a | Check kinds control, exploit, variant, behavior, regression, security, suite. Exploit and variant must print `PPV_REACHED` on stdout before the assertion and run side-blind (cannot see which revision). Fixed minimal env. Timeout is a gap, never a pass | `assessment` status complete or incomplete, findings and gaps | `result.json`, `report.md`, raw logs per check | Patch author gets check id, assertion and logs. New pinned run after each revision | Local code only. Refuses forwarding credential-like env vars |
| TOB-SE | Detection patterns for footguns | Validate findings phase | n/a | n/a | n/a | Read-only tools |
| TOB-SC | Scripts measure, agent judges | Unavailable data is never evidence of risk. An absent measurement is never a clean verdict | Per criterion clean, flagged, unassessable | Risk report | n/a | n/a |
| TOB-CM | Code reading | Ratings without file:line are unsubstantiated | 0 Missing to 4 Strong, any Weak criterion makes the category Weak | Scorecard report | n/a | n/a |
| OAI | Framework reference files | Line numbers required in report | Sections by severity and urgency, numeric IDs | `security_best_practices_report.md` | One finding at a time, consider regressions, run the user's test flow | Do not over-report TLS or secure cookies on non-TLS dev setups |
| SP | Reviewer reads the diff | Verification gate: run the full command fresh, read output and exit code, only then claim. Regression test needs red-green with revert | Critical, Important, Minor plus Ready to merge yes, no, with fixes | Strengths, issues with file:line, recommendations, assessment | Re-review per fix round: ADDRESSED needs file:line, "attempted" is not addressed, list new breakage, out-of-scope notes do not extend the loop | Reviewer is read-only, never moves HEAD, spawns no sub-agents |
| MP | Two parallel sub-agents | Each finding quotes the standard or spec line | None across axes on purpose | `## Standards` and `## Spec` sections | n/a | n/a |
| JA | SAST and secret tools, manual review, `pg_stat_statements`, `EXPLAIN (ANALYZE, BUFFERS)` | PoC only, do not exceed it. DB: re-run EXPLAIN and measure wall clock after each change | CVSS with Critical to Info | Executive summary, findings table, detailed findings | DB changes applied incrementally and validated one by one | Written authorization before active testing. Non-production first, revert if write performance or replication lag degrades |
| AR | Scripts (`vulnerability_scanner.py`, `dependency_auditor.py`, `performance_profiler.py`, `api_load_tester.py`), personas | Adversarial personas must each find at least one issue (forces search, risks padding). Pen test CVE triage: critical plus exploitable plus reachable first, rerun audit after fix | BLOCK, CONCERNS, CLEAN. Promotion when 2 personas agree | Structured report | Profiler: measure after the fix | Written authorization for pen testing |
| OWA | Entry point map, checklist sweep | 4 questions: attacker-controlled input, sink reachable past existing controls (look for central middleware), blast radius, every step possible. Unknown reachability is "Needs verification", not High | Critical to Info plus confidence Confirmed, Likely, Needs verification | One block per finding with Path entry to sink | n/a | n/a |
| VS | Trace input to sink | Verify whether an existing defense blocks exploitation, report only verified exploitable findings | By severity | file:line, class, exploit path, minimal fix | Build mode adds negative tests (401 unauthenticated, 404 cross-tenant, extra fields rejected) | n/a |
| CUR | n/a | n/a | n/a | n/a | n/a | No new dependencies without approval |
| OB | `backend-scan`, `db-lint`, area walk, SQL logging, EXPLAIN ANALYZE, `pg_stat_statements`, smoke and stress load tests with k6 or `load-test` | 5 gates: reachable, not handled elsewhere, real impact, evidence (code path with file:line or a measurement), concrete fix. Query count that grows with rows is a confirmed N+1 | Critical, High, Medium, Low, Info. 13 areas graded 0 to 4 with weights, Critical caps area at 0, High at 1, score out of 100, unassessed areas dropped and rescaled | `map.md`, `scan.txt`, `findings.md`, `evidence/`, `report.md`. Finding has Impact, Evidence, Fix, Verify | Checklist mode: fix bottleneck items first, rerun the same stress test, before and after numbers | Load tests: local and private hosts by default, any other host needs a stated authorization and a rate cap, never third parties |
| OS | `grep-audit`, recon of routes and browser data, class tests with proof payloads | 6 gates: reproduced at least twice, evidence saved, real impact, in scope, not by design, root cause understood. Drop if not reproducible on a second try | Critical to Info, CVSS vector when used | Report with OWASP and CWE mapping, remediation table P0 first | Fixes described, not applied | Scope file before any active test. Lightest touch. Ask before deleting data you did not create, emailing, charging. Stop at scope boundary |
| OC | `prod-scan`, `prod-url`, `npm audit`, `gitleaks`, browser checks | A pass needs proof (file and line, header value, command output, screenshot). No proof is not a pass. Never upgrade `manual` to `pass` without doing the check | pass, fail, warn, manual, n/a. Blockers listed first | `report.md` from a template, verdict plus counts | Fix mode: blockers, then fails, then warns. Rerun the scans and report counts before and after | Looks, does not attack. Exposure probes only on local hosts or with confirmed ownership. Never print a secret. Never submit real forms or payments on a live site |

---

## 2. Merged list of unique audit checks and workflow steps

Tags name every skill or standard that states the check. A tag means I saw the check in that source, not that the source proves it.

### 2.1 Workflow steps

| # | Step | Named by |
|---|------|----------|
| W1 | Confirm scope and authorization, write it down before any active test | OS, OC, JA, AR, CF (sandbox acceptance), OB (load tests) |
| W2 | Pin the source: commit SHA, dirty or clean tree | CF, CFL, TOB-PB, TOB-PPV, SP, MP |
| W3 | Detect the stack from manifest files and load stack-specific references | OB, OC, OAI, OWA, VS, TOB-SA |
| W4 | Read the project's own standards and spec files first | MP, SP, OAI (overrides), CCSR (existing security patterns) |
| W5 | Ask forcing questions the code cannot answer (traffic, tenancy, sync or async, data sensitivity, RPO and RTO, SLO) | AR, OB (design mode) |
| W6 | Map the system: entry points (routes, jobs, consumers, cron, CLI), auth model, data, outbound dependencies, hot paths | OB, OS (recon), OWA, VS, CF, TOB-AC, SRE (architecture and dependencies) |
| W7 | Build a coverage ledger of units and never claim coverage of an unchecked unit | CF, CFL |
| W8 | Run static tools: Semgrep, CodeQL, project scan scripts, and report what did not run | TOB-SA, OB, OS, JA, AR, CUR |
| W9 | Dependency audit with advisories and a reachability decision | CF, TOB-SC, OC (BE18), OS, JA, AR, CUR, ASVS 15.1.1, 15.2.1, T10 A03 |
| W10 | Secret scan of the tree and git history | OC (BE4), OS, JA, AR, CUR |
| W11 | Walk each area by tracing input to sink | OS, OWA, VS, CCSR, OB |
| W12 | Measure when the app runs: SQL logging and query counts, EXPLAIN, top queries, load smoke | OB, JA (database-optimizer), AR (profiler) |
| W13 | Stress test first to find the real bottleneck, then fix in bottleneck order | OB (checklist) |
| W14 | Compare each entry point to its peers and flag the outlier that lacks a control | CF (entry-point pass) |
| W15 | Lifecycle pass on stored states: sessions, tokens, grants, revocation, expiry | CF |
| W16 | Variant search for every confirmed root cause | TOB-VA, CF |
| W17 | Chain step: combine primitives into one attack | CF, TOB-FP (exploit chains) |
| W18 | History lens: past security fixes and incomplete fixes | CF, TOB-DR |
| W19 | Coverage critic after each hunting wave, plus a distinct final-clean critic | CFL |
| W20 | Independent verifier that did not hunt the finding | CF, CFL, CCSR, TOB-PB, TOB-PPV |
| W21 | Machine-checked output (JSON schema, ledger validator) | CFL, TOB-PB (record checker), TOB-PPV |
| W22 | Rank fixes by impact over effort, blockers first | OB, OS, OC |
| W23 | Fix one finding at a time, small, in project idiom, with tests | OAI, OB, OC, TOB-PB |
| W24 | Prove the patch: fails on baseline, passes on patch, fails again on revert | TOB-PB, SP |
| W25 | Validate the patch against variants, behavior preservation and regressions | TOB-PPV, TOB-PB (regression hunt) |
| W26 | Scoped re-review of each fix round, every finding ADDRESSED or NOT ADDRESSED with file:line | SP |
| W27 | Rerun the same scans and the same load test after fixes and report before and after | OB, OC, AR, JA |
| W28 | Report items that cannot be seen from code as unverified with the owner who can confirm | OB, OC, CF (needs_validation) |
| W29 | Run the audit twice or a second pass on the most open units, because runs find different defects | CF |

### 2.2 Audit checks by area

**Authentication**

| # | Check | Named by |
|---|-------|----------|
| A1 | Auth middleware is global or deny by default, list routes that skip it and justify each | OB (B1), OC (BE10), OWA, CWE-306, CWE-287, CWE-288, T10 A07, API2 |
| A2 | Passwords hashed with argon2id, scrypt or bcrypt, library salt | OB, CUR, T10 A04 |
| A3 | Tokens fully verified (signature, expiry, algorithm pinned, no `alg: none`) | OB, OS (`jwt-unverified`), TOB-SE, CCSR |
| A4 | Session tokens from a CSPRNG, rotated on login, unusable after logout or expiry | OWA (ASVS 7.2.3, 7.2.4, 7.4.1), OS (session), OC (BE17), CF (lifecycle) |
| A5 | Brute force and credential stuffing limits on login, signup, reset | OB, OWA (ASVS 6.3.1), AR |
| A6 | Revoked, expired or rebound state is never accepted again (sessions, API keys, invites, reset codes) | CF (lifecycle pass) |
| A7 | No default accounts or hardcoded fallback secrets, fail closed when a secret is unset | OWA (ASVS 6.3.2), VS, TOB-SE |

**Authorization**

| # | Check | Named by |
|---|-------|----------|
| Z1 | Object-level authorization: ownership or tenant in the query for every id from the request | OB (B2), OS, OC (BE3, BE6, BE19), VS, CCSR, API1, ASVS 8.2.2, CWE-639, CWE-862, T10 A01 |
| Z2 | Function-level authorization on admin and privileged routes, checked on the server | OB, OC (BE5), API5, ASVS 8.2.1, 8.3.1, CWE-863, CWE-269 |
| Z3 | Field-level authorization and mass assignment: body cannot set role, owner, tenant, price, status | OB (B17), OS (tampering), OC (BE13), VS, API3, ASVS 8.2.3, 15.3.3 |
| Z4 | Tenant isolation for every operation, including exports, backups, caches and derived data | CF (data isolation companion), ASVS 8.4.1, OB |
| Z5 | Authorization reads the same form of a field as the router (encoded path, repeated header, case) | CF (entry-point `form` outliers) |
| Z6 | 404 instead of 403 on foreign objects, non-guessable public ids | VS, OAI |
| Z7 | RLS on every table and private buckets when the client reaches the database directly | OB (B18), OC (BE2, BE8), OS |
| Z8 | Service-to-service calls use the originating user's permissions, not the intermediary's | ASVS 8.3.3 |

**Input validation and injection**

| # | Check | Named by |
|---|-------|----------|
| I1 | Schema validation on every input at a trusted layer, body size limit, allowlists | OB (B3), OC (BE9), VS, CUR, ASVS 2.2.1, CWE-20 |
| I2 | Parameterized SQL and ORM, identifiers allowlisted (ORDER BY, column names) | VS, OWA, CCSR, JA, CUR, CWE-89, T10 A05 |
| I3 | No shell or command built from input | CCSR, OS, CWE-78, CWE-77 |
| I4 | No eval, template injection or unsafe deserialization of untrusted data | CCSR, OS, AR, CWE-94, CWE-502, T10 A08 |
| I5 | Path traversal and file include on file paths from input | CCSR, OS, CWE-22, CWE-98 |
| I6 | Uploads: type, size, storage location, no execution | OC (BE14), OS, CWE-434, ASVS V5 (chapter listed) |
| I7 | SSRF: user-controlled host or scheme in outbound fetches, no redirect following unless intended | OS, AR, API7, CWE-918, ASVS 15.3.2 |
| I8 | Type juggling, prototype pollution and HTTP parameter pollution | ASVS 15.3.5, 15.3.6, 15.3.7 |
| I9 | Webhooks and queue messages verified before trust | OS (tampering), VS, API10 |
| I10 | Data from third-party APIs validated like user input | API10, OWA |

**Secrets, config and data exposure**

| # | Check | Named by |
|---|-------|----------|
| S1 | No secrets in code, config, git history or client bundles, leaked keys rotated | OB (B13, B16), OC (BE1, BE4), OS, VS, CUR, CCSR |
| S2 | Config from the environment, validated at startup, no unsafe defaults | OB (B13), 12F III, TOB-SE |
| S3 | Responses return only needed fields (no password hash, internal flags) | OB (B3, B16), OC (BE16), ASVS 15.3.1, API3, CWE-200 |
| S4 | No debug mode, env dump endpoints, stack traces or verbose errors in production | OC (BE20), OS, CCSR, ASVS 15.2.3, 16.5.1 |
| S5 | CORS, CSRF, cookie flags, security headers, framework defaults not overridden unsafely | CF (framework defaults), VS, OS, OC, CWE-352 |
| S6 | No sensitive data in URLs or query strings | OWA (ASVS 14.2.1) |
| S7 | Intermediary headers (client IP, forwarded host) not overridable by end users | ASVS 4.1.3, 15.3.4 |
| S8 | API inventory: no forgotten versions, debug routes or GraphQL introspection in production | API9, ASVS 4.3.2 |

**Data access and database**

| # | Check | Named by |
|---|-------|----------|
| D1 | No N+1: query count per request does not grow with rows | OB (B4), JA (code-reviewer), AR |
| D2 | Every query bounded, paginated (keyset on large tables), lean column list | OB (B5) |
| D3 | Hot queries use an index, foreign keys indexed, constraints in the database | OB (B6), JA (database-optimizer) |
| D4 | Migrations do not lock or rewrite large live tables, expand then contract | OB (db-lint, migrations topic), SP (migration strategy), AR |
| D5 | Connection pool sized and query timeouts set | OB (checklist, load testing) |
| D6 | Correct types for money, time and ids | OB (B14) |
| D7 | Least privilege database user | CUR |
| D8 | Lock contention and deadlocks found and resolved | JA (database-optimizer), OB (load testing) |

**Transactions, idempotency and concurrency**

| # | Check | Named by |
|---|-------|----------|
| C1 | Business operations are atomic or roll back fully | OB (B7), ASVS 2.3.3, AR (partial transactions under A10) |
| C2 | Limited resources cannot be double-booked (stock, seats, balances), read-then-write is atomic | OB (B7), ASVS 2.3.4, 15.4.2, OS (race conditions) |
| C3 | Payment and order creation idempotent, retries cannot double charge | OB (B7), AWS REL04-BP04 |
| C4 | No job enqueued inside an uncommitted transaction (outbox) | OB |
| C5 | Multi-step flows cannot skip or replay steps | OS (business logic), ASVS 2.3.1 |
| C6 | Shared state in threads or workers synchronized, no starvation | ASVS 15.4.1, 15.4.3, 15.4.4, AR (adversarial) |

**Errors, logging and observability**

| # | Check | Named by |
|---|-------|----------|
| E1 | One error handler, consistent error shape, generic message to the client | OB (B11), VS, ASVS 16.5.1 |
| E2 | Fail closed on exceptions, no fail-open (processing despite validation errors) | T10 A10, ASVS 16.5.3, VS, AR |
| E3 | Last-resort handler for unhandled exceptions and rejections | OB, ASVS 16.5.4 |
| E4 | No empty catches or swallowed errors | OB, AR (adversarial) |
| L1 | Structured logs with request id, no secrets or PII, log injection encoded | OB (B9), OC (BE12), CCSR (precedent 1), ASVS 16.2.5, 16.4.1, 12F XI |
| L2 | Security events logged: auth attempts, failed authorization, bypass attempts | ASVS 16.3.1 to 16.3.4, T10 A09 |
| L3 | Audit log for sensitive actions | OB (logging) |
| O1 | RED or golden signal metrics, tracing, alerting | OB (B10), JA (sre-engineer), SRE (instrumentation, monitoring) |
| O2 | Separate liveness and readiness checks, readiness checks the database | OB (B10) |
| O3 | Error tracker with release and request id | OB (checklist) |

**Resilience, limits and background work**

| # | Check | Named by |
|---|-------|----------|
| R1 | Timeout on every outbound client | OB (B8), AWS REL05-BP05, SRE (launch checklist), AR |
| R2 | Retries bounded with backoff and jitter | OB (B8), AWS REL05-BP03, SRE |
| R3 | Rate limits per user, key or IP on expensive routes, shared store across instances, 429 with Retry-After | OB (B8), OC (BE7), AR, API4, API6, ASVS 2.4.1, AWS REL05-BP02 |
| R4 | Resource limits: payload size, page size, GraphQL depth and cost, upload size, paid third-party quota | API4, ASVS 4.3.1, 15.2.2, CF (resource exhaustion companion), CWE-770 |
| R5 | Graceful degradation when a dependency fails, circuit breakers, fail fast and limit queues | AWS REL05-BP01, REL05-BP04, ASVS 16.5.2, SRE |
| R6 | Graceful shutdown and fast startup | OB (B13), 12F IX |
| R7 | Slow work leaves the request path, nothing blocks the event loop | OB (B12) |
| R8 | Jobs: idempotent consumers, retry and dead letter, queue depth visible | OB (async-jobs topic) |
| R9 | Stateless processes, admin tasks as one-off processes | 12F VI, 12F XII, AWS REL05-BP06 |
| R10 | Emergency levers (feature kill switch, load shedding) | AWS REL05-BP07 |
| R11 | Backups automated, encrypted, restore tested, DR plan | OB (checklist), SRE (launch checklist), AWS (failure management) |

**Caching and performance**

| # | Check | Named by |
|---|-------|----------|
| P1 | Cache keys cannot mix users or tenants, TTL and invalidation defined | OB (caching) |
| P2 | Stampede protection (staggered TTL, single flight) | OB (load testing) |
| P3 | p95 and p99 per route visible, slow query log or `pg_stat_statements` on | OB (checklist), JA |
| P4 | Load test with a production-sized dataset, record knee, p95, p99, error rate and the first saturated resource | OB (load testing), AR (load tester, k6), SRE (launch checklist) |
| P5 | Soak test for memory growth, profile CPU and memory before tuning | OB, AR (profiler) |
| P6 | Capacity for expected peak and growth headroom | SRE (launch checklist), AR (QPS forcing question) |

**Dependencies, build and deploy**

| # | Check | Named by |
|---|-------|----------|
| B1 | Known vulnerable dependency versions with reachability | CF, OC (BE18), OS, JA, AR, ASVS 15.1.1, 15.2.1, T10 A03 |
| B2 | Dependency risk (maintainers, staleness) and dependency confusion | TOB-SC, ASVS 15.2.4 |
| B3 | Explicit declared dependencies, dev and prod parity, separate build and run | 12F II, 12F V, 12F X |
| B4 | Container runs as non-root with resource limits | OB (review area walk) |
| B5 | Change management: staged rollout, canary, repeatable release | SRE (PRR change management, launch checklist), AWS (REL08 area) |

**Tests**

| # | Check | Named by |
|---|-------|----------|
| T1 | Integration tests on a real database of the same engine | OB (B15) |
| T2 | Authorization matrix tests that expect denial (401, 404 cross tenant, extra fields rejected) | OB, VS |
| T3 | Query-count tests on list endpoints | OB |
| T4 | Changed code has test coverage | TOB-DR, SP, JA |
| T5 | Mutation and property tests for critical logic | TOB (mutation-testing and property-based-testing skills exist in the repo, not opened) |

---

## 3. Best practices for proving findings and filtering false positives

The surveyed skills split into two camps. CCSR and CF upstream (default unit review) judge from code reading alone, and CF says so plainly in its README ("Findings are strong leads from reading the code, not proof"). TOB-PB, TOB-PPV, CFL six-phase, OS, OB and OC require something to run. A backend audit can almost always start the app locally, so it should take the second camp as the rule and the first camp only as the lead generator.

### 3.1 Gate a candidate before it becomes a finding

1. Restate the claim in one sentence (input, sink, missing control, impact). TOB-FP reports that half of false positives collapse at this step.
2. Name all five parts or drop it: attacker, input they control, path with file and line per step, the control that is missing or wrong, the result for an asset (CF candidate rules).
3. Write the verifier facts before a verdict: who controls the input and how much they are trusted, what they can already do (`before`), what the defect adds (`gain`), whose data it reaches (`blast_radius`), and the preconditions. A `gain` of nothing means refuted (CF verify).
4. Check the controls that live elsewhere before claiming a gap: global middleware, base repository scope, ORM default, database constraint, gateway, framework default (OB gate 2, OWA question 2, CF). Name the line that covers it when you drop it.
5. Reachable in a real request, job or deploy path. Dead code and test-only code are notes (OB gate 1, TOB-FP red flags, CCSR exclusion 11).
6. Not by design: an admin doing admin things is not escalation (OS gate 5). But a TODO or comment calling it "known" is not a reason to drop (CF).
7. Root cause named, so the fix is specific (OS gate 6, OB gate 5).
8. Use the three-state model: `confirmed` only with an observed result, `needs_validation` with the exact missing fact and a plan, `rejected` with the deciding line, kept so later runs do not repeat it (CFL).

### 3.2 Prove by execution, not by reading

These are the execution practices the surveyed skills actually require:

- Reproduce on the unchanged baseline and keep raw stdout, stderr, exit status and timing (TOB-PB reproduce-bug).
- Reproduce at least twice on purpose (OS gate 1).
- Print a reached marker right before the assertion, on stdout, flushed. A nonzero exit alone does not prove the bug, because an import error or a failed build also exits nonzero (TOB-PB `PATCH_REACHED`, TOB-PPV `PPV_REACHED`).
- Keep the harness blind to which revision it runs on, so it cannot assert on the label instead of the code (TOB-PPV side-blind).
- Include a benign control that passes on both revisions, so a harness failure is not read as a bug (TOB-PPV, TOB-PB).
- At least two distinct failing representatives for a class of bug (TOB-PB prove-patch).
- A different fresh agent reruns the unchanged package without the reproducer's transcript and may not repair the PoC. If it cannot reproduce, the verdict is inconclusive, not confirmed (TOB-PB validate-bug).
- Run with a fixed minimal environment and never forward credential-like variables (TOB-PPV, CF sandbox).
- A timeout, missing marker or setup failure is a gap. Never relabel a gap as a pass (TOB-PB, TOB-PPV).
- For HTTP: save request and response for each principal (anonymous, user A, user B, admin). A second test account proves IDOR (OS, OC BE3, BE6, BE19).
- For performance: a query count that grows with rows is a confirmed N+1. Run EXPLAIN (ANALYZE, BUFFERS) on a production-sized seed, because missing indexes do not show on 50 rows. Load test with an open workload model to avoid coordinated omission, report the knee, p95, p99, error rate and the first saturated resource (OB, JA database-optimizer, AR profiler).
- For tools: record what did not run, and treat zero findings as a reason to check extraction and rule coverage, not as a clean result (TOB-SA). An absent measurement is never a clean verdict (TOB-SC).
- For claims of success: run the full command fresh, read the whole output and exit code, then claim (SP verification-before-completion).

### 3.3 Filter false positives with known patterns

- Apply the TOB-FP 13-item checklist to every candidate: full validation chain, conditional logic that makes the bug impossible, defensive assertions, confirmed data path, data source trust level, bounds math, TOCTOU proof that the value can change, API contract, internal storage vs external input, pattern vs analysis, proof that concurrent access is possible, real vs theoretical impact, defense in depth vs primary control.
- Reject the rationalizations TOB-FP lists, especially "this pattern looks dangerous" and "this is clearly critical", because LLMs are biased toward seeing bugs and overrating severity.
- CCSR precedents that hold for backends too: environment variables and CLI flags are trusted, UUIDs are not guessable, React and Angular escape by default, logging URLs is fine but logging secrets is not, SSRF matters only when the host or scheme is controlled.
- Do not copy CCSR's hard exclusions blindly. It drops DoS, rate limiting, resource exhaustion, memory and fd leaks, outdated dependencies and missing audit logs, and every one of those is in scope for a backend production audit (API4, ASVS 2.4.1, 15.2.2, 16.3, OB B8, OC BE7, BE18).
- Do not force findings. The AR adversarial personas must each find one issue, which invites padding. OWA and CFL say the opposite: if nothing is exploitable, say so, and a clean run may have zero confirmed records.
- Merge duplicates by root cause. One root cause with several entry paths is one finding with the strongest trace (CFL, OS).

### 3.4 Calibrate severity to what was shown

- Overall severity cannot exceed demonstrated impact (CFL). Only confirmed records get a severity.
- High vs medium: does the observed result fully defeat an explicit control for an action with real consequences, or only weaken it (CFL).
- Downgrade when impact cannot be stated, when it needs an out-of-scope step, or when it is a hygiene item (OS downgrade rules).
- Severity anchors for reliability and performance come from OB: Critical is cross-tenant exposure, data loss or an outage under normal load. High is an outage or severe slowdown at expected peak or secrets in logs. Medium degrades at growth.

---

## 4. Recommended workflow and done-bar for `backend-audit`

### 4.1 Principles

1. Every item in the report, finding or pass, points at an evidence file made by a command that ran in this session. Reading code produces leads. Leads are not findings and not passes. (User requirement, OC "no proof means not a pass", SP iron law, TOB-PB receipts.)
2. Run locally. Start the app from the project's own start command against a local database with a production-sized seed. Never write to production. Back up any database before a change that touches data. (OB, CF sandbox, OS safe by default.)
3. The reviewer is never the author. Each audit round uses a fresh agent that did not write the code under review and did not hunt the finding it verifies. (CF, CFL, TOB-PB, SP.)
4. A gap is reported as a gap. A check that could not run is `not verified` with the blocker, never `pass`. (TOB-PPV, TOB-SC, OB, OC.)

### 4.2 Phases

**Phase 0. Scope and safety.** Write `scope.md`: target path, commit SHA, local URL, local database name and backup path, test accounts (anonymous, user A, user B in another tenant, admin), what is out of scope. Refuse remote hosts unless the user states ownership, then cap the rate (OS, OB load-testing).

**Phase 1. Research.** Detect the stack and load stack notes (OB, OAI). Read the project's standards and spec (MP, SP). Ask only the forcing questions the code cannot answer (AR, OB design). Build `map.md`: every route with method, path, auth, role, handler file and line, every job, consumer and cron, every outbound dependency, the hot paths (OB, CF entry-point inventory). Turn the map into a coverage ledger, one unit per route group or job family per area (CFL).

**Phase 2. Baseline by execution.** Build. Run the test suite and save the result as the baseline. Start the app, seed data, turn on SQL logging. Run the static tools with saved output: Semgrep with `--metrics=off` and third-party rules, CodeQL when the build allows, dependency audit, gitleaks on history, plus project scan scripts (TOB-SA, OB, OC). Record which tools did not run.

**Phase 3. Audit (hunt).** For each ledger unit, walk the checks in section 2.2 from source to sink, then prove each lead by running it:
- authz: the same request as anonymous, user A, user B and admin, and a body with `role`, `tenant_id`, `price`, `status` set by the client
- entry-point peer matrix: flag the route that lacks the control its peers have (CF)
- injection and SSRF: a minimal non-destructive probe (boolean or time-based SQL check, a local canary URL) (OS)
- data access: query count at 1 row and at 50 rows per list endpoint, EXPLAIN (ANALYZE, BUFFERS) on hot queries with seeded volume, `db-lint` on migrations (OB)
- concurrency and idempotency: N parallel requests on each read-then-write and on payment or order creation, then check the database state (OB B7, ASVS 2.3.4)
- resilience: stub a dependency to hang or fail and confirm the timeout, retry cap and error shape (AWS REL05, ASVS 16.5.2, 16.5.3)
- limits: oversized body, huge page size, burst against login and expensive routes until 429 (API4, R3, R4)
- performance: smoke then stress or breakpoint on the 3 to 5 hottest endpoints, record knee, p95, p99, error rate, saturated resource (OB)
Each lead ends as a candidate with evidence, a `needs_validation` item with a blocker, or a dropped lead with the deciding line in `notes.md`. A coverage critic then looks for unmapped routes, parallel paths and units closed without evidence, and its accepted gaps go back into this phase (CFL).

**Phase 4. Validate with a fresh verifier.** A fresh agent gets only the candidate and its evidence package, reruns the repro script, writes the verifier facts (3.1 step 3), and returns confirmed, needs_validation or rejected. It may not repair the repro (TOB-PB validate-bug). Then run a variant search for each confirmed root cause (TOB-VA, CF).

**Phase 5. Plan.** Rank: blockers and Critical first, then items that explain the measured bottleneck, then impact over effort (OB, OC). Group findings by root cause. Write `plan.md` with one entry per fix: finding ids, files, the failing test to write, the repro that must flip.

**Phase 6. Execute fixes.** Per fix: write the failing test first and save its red run, apply the smallest fix at the last trusted decision point, save the green run, revert the fix and confirm red again, restore (SP red-green-revert, TOB-PB three arms). Rerun the repro script, which must now exit 0, and its control. Run the full suite. Commit one fix per commit.

**Phase 7. Audit the fixes with a fresh reviewer.** A fresh agent verdicts every finding ADDRESSED or NOT ADDRESSED with file and line and the rerun output, and lists new breakage in the fix diff. "Attempted" is not addressed (SP re-review). Rerun the static tools and the same load test with the same data and report before and after (OB, OC).

**Phase 8. Full re-audit.** A fresh agent runs Phases 2 to 4 over the whole scope again, not only the fixed lines, because each pass misses some of what another finds (CF) and fixes can break untouched paths (TOB-PPV). New confirmed findings go back to Phase 5. Loop.

### 4.3 Evidence format

Folder `backend-audit-<slug>-<YYYYMMDD>/`, git ignored:

```
scope.md            target, SHA, local URL, DB backup path, accounts, out of scope
map.md              routes, jobs, dependencies, hot paths
ledger.json         one unit per area and route group, status planned | covered | candidate | blocked | deferred
baseline/           build log, test suite run, tool runs (one file per tool, plus not-run.txt)
evidence/<ID>/      one folder per finding and per pass item
  repro.sh          or repro.ps1, rerunnable, prints REACHED before the check, exits 1 when the defect is present and 0 when fixed
  run-1.txt run-2.txt   two baseline runs: argv, cwd, SHA, UTC time, exit code, elapsed ms, stdout, stderr
  http/             per principal: request (method, URL, headers with tokens redacted, body) and response (status, headers, body or body hash)
  measure/          query log with count, EXPLAIN output, load test summary JSON, before and after with the same command and seed
  test-red.txt test-green.txt test-revert.txt   for the fix
  verify.json       verifier facts and verdict from the fresh agent
findings.json       confirmed, needs_validation, rejected records
report.md           summary, findings, pass list, gaps, before and after numbers
```

Finding record fields: `id`, `fingerprint` (root cause, no line numbers), `area`, `check_ids` (section 2.2), `standard_refs` (API, ASVS, CWE, T10), `title`, `trace` (entry to sink, file and line per step), `principal` and `blast_radius`, `repro` (path to `repro.sh`), `observed` (actual output), `severity` (only for confirmed), `fix`, `test` (path), `status` (open, fixed, verified), `verifier` (agent id that is not the hunter).

Pass record fields: `check_id`, `scope` (which routes or units), `method` (http, test, tool, measure, source), `evidence` (path), `result`. A pass whose method is `source` alone is allowed only for checks that cannot be executed (for example password hashing algorithm choice), and the report marks it as source-checked.

Rules: never print a secret, name the key and file (OC). Redact tokens in HTTP captures. Do not keep production data in evidence.

### 4.4 Done-bar

The loop ends only when all of these hold, each backed by a file in the folder:

1. Coverage: every ledger unit is `covered`, `candidate` resolved, or explicitly `deferred` or out of scope with a reason, and a final-clean coverage critic returned no accepted gaps (CFL).
2. Every confirmed Critical, High and Medium finding is fixed and verified: red test on baseline, green on fix, red again on revert, repro exits 0, control passes, full suite green (TOB-PB, SP, TOB-PPV).
3. A fresh reviewer marked every fixed finding ADDRESSED with file and line and a rerun, and found no new Critical or Important breakage in the fix diffs (SP).
4. The last full re-audit round by a fresh agent produced zero new confirmed Critical, High or Medium findings (CF repeated runs, CFL final-clean).
5. Static tools rerun on the final SHA show no new findings, and every tool that did not run is listed (TOB-SA).
6. Performance: the same load test on the same seed shows before and after numbers, and the hot endpoints meet the stated target or the remaining bottleneck is named with evidence (OB).
7. Every Low finding, accepted risk and `needs_validation` item is listed with an owner check, nothing dropped silently (CFL, OB, OC).
8. No pass in the report lacks an evidence path (OC).

Loop cap: after 3 fix attempts on one finding without a proven fix, mark it Not ready and stop for the user (TOB-PB). After a set number of full rounds (5 is a reasonable default), stop and report what is still open instead of looping forever.

### 4.5 Why this shape

- Execution proof beats confidence scores. CCSR filters by a confidence of 8 from reading alone, and CF upstream warns its default output is leads. TOB-PB and TOB-PPV show what a checkable proof looks like, with markers, controls and side-blind runs that stop an agent from faking a pass.
- Backends fail in ways security-only skills exclude. CCSR drops DoS, rate limits and leaks. Only OB, OC, AR, JA and the standards (API4, ASVS 2.3, 15.4, 16.5, AWS REL04 and REL05, SRE) cover N+1, indexes, transactions, races, timeouts and load. A backend audit has to merge both camps.
- Fresh reviewers catch shared blind spots. CF second check, CFL verifiers, TOB-PB separate reproducer, validator and prover, and SP re-review all separate author and judge.
- Coverage needs a ledger. Without one, "no findings" can mean "not looked at". CFL ledger and critics, and TOB-SA "zero findings needs investigation", both guard against that.
- Measuring first keeps fixes honest. OB checklist and AR profiler both stress test or profile before fixing and rerun the same test after.

---

## 5. Sources opened (all on 2026-12-19)

GitHub files were read through `gh api repos/<owner>/<repo>/contents/<path>` with the raw media type. The URLs below are the matching GitHub locations.

Repository metadata (stars, license, push date): `gh api repos/<repo>` for trailofbits/skills, trailofbits/skills-curated, anthropics/claude-code-security-review, cloudflare/security-audit-skill, obra/superpowers, mattpocock/skills, Jeffallan/claude-skills, alirezarezvani/claude-skills, ComposioHQ/awesome-claude-skills, travisvn/awesome-claude-skills, BehiSecc/awesome-claude-skills, agamm/claude-code-owasp, BehiSecc/VibeSec-Skill, openai/skills, PatrickJS/awesome-cursorrules. avelikiy/great_cto returned 404.

Trail of Bits:
- https://github.com/trailofbits/skills (tree listing)
- https://github.com/trailofbits/skills/blob/main/plugins/fp-check/skills/fp-check/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/fp-check/skills/fp-check/references/gate-reviews.md
- https://github.com/trailofbits/skills/blob/main/plugins/fp-check/skills/fp-check/references/false-positive-patterns.md
- https://github.com/trailofbits/skills/blob/main/plugins/variant-analysis/skills/variant-analysis/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/static-analysis/skills/semgrep/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/static-analysis/skills/codeql/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/differential-review/skills/differential-review/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/entry-point-analyzer/skills/entry-point-analyzer/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/patching-bugs/skills/patching-bugs/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/patching-bugs/skills/reproduce-bug/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/patching-bugs/skills/validate-bug/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/patching-bugs/skills/prove-patch/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/post-patch-validation/skills/post-patch-validation/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/sharp-edges/skills/sharp-edges/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/supply-chain-risk-auditor/skills/supply-chain-risk-auditor/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/vulnerability-triage-brocards/skills/vulnerability-triage-brocards/SKILL.md (first lines only)
- https://github.com/trailofbits/skills/blob/main/plugins/audit-context-building/skills/audit-context-building/SKILL.md
- https://github.com/trailofbits/skills/blob/main/plugins/second-opinion/skills/second-opinion/SKILL.md (first lines only)
- https://github.com/trailofbits/skills/blob/main/plugins/building-secure-contracts/skills/code-maturity-assessor/SKILL.md
- https://github.com/trailofbits/skills-curated (tree listing)
- https://github.com/trailofbits/skills-curated/blob/main/plugins/openai-security-best-practices/skills/openai-security-best-practices/SKILL.md
- https://github.com/trailofbits/skills-curated/blob/main/plugins/openai-security-threat-model/skills/openai-security-threat-model/SKILL.md
- https://github.com/trailofbits/skills-curated/blob/main/plugins/ffuf-web-fuzzing/skills/ffuf-web-fuzzing/SKILL.md (downloaded, not used)

Anthropic:
- https://github.com/anthropics/claude-code-security-review (tree listing)
- https://github.com/anthropics/claude-code-security-review/blob/main/.claude/commands/security-review.md
- https://github.com/anthropics/claude-code-security-review/blob/main/claudecode/findings_filter.py
- https://github.com/anthropics/claude-code-security-review/blob/main/claudecode/prompts.py (downloaded, not read in full)
- https://github.com/anthropics/claude-code-security-review/blob/main/README.md (downloaded, not read in full)

Cloudflare:
- https://github.com/cloudflare/security-audit-skill (tree listing)
- https://github.com/cloudflare/security-audit-skill/blob/main/README.md
- https://github.com/cloudflare/security-audit-skill/blob/main/bench/README.md
- https://github.com/cloudflare/security-audit-skill/blob/main/skills/security-audit/SKILL.md
- https://github.com/cloudflare/security-audit-skill/blob/main/skills/security-audit/unit-review/verify.md
- https://github.com/cloudflare/security-audit-skill/blob/main/skills/security-audit/unit-review/candidate-rules.md
- https://github.com/cloudflare/security-audit-skill/blob/main/skills/security-audit/unit-review/entry-group.md
- Local: a local clone of cloudflare/security-audit-skill: SKILL.md, VALIDATION-AND-REPORTING.md, HUNTING.md (candidate gate, structured result, critic waves), headings of RECONNAISSANCE.md, ATTACK-CLASSES.md, RESOURCE-EXHAUSTION-AND-AVAILABILITY.md, DATA-ISOLATION-AND-LIFECYCLE.md, plus `git -C ... remote -v` and `log -1`

obra/superpowers:
- https://github.com/obra/superpowers (tree listing)
- https://github.com/obra/superpowers/blob/main/skills/requesting-code-review/code-reviewer.md
- https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/re-review-prompt.md
- https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md
- https://github.com/obra/superpowers/blob/main/skills/requesting-code-review/SKILL.md and https://github.com/obra/superpowers/blob/main/skills/receiving-code-review/SKILL.md (downloaded, not read in full)

mattpocock/skills:
- https://github.com/mattpocock/skills (tree listing)
- https://github.com/mattpocock/skills/blob/main/skills/engineering/code-review/SKILL.md

Jeffallan/claude-skills:
- https://github.com/Jeffallan/claude-skills (tree listing)
- https://github.com/Jeffallan/claude-skills/blob/main/plugin/skills/security-reviewer/SKILL.md
- https://github.com/Jeffallan/claude-skills/blob/main/plugin/skills/database-optimizer/SKILL.md
- https://github.com/Jeffallan/claude-skills/blob/main/plugin/skills/sre-engineer/SKILL.md
- https://github.com/Jeffallan/claude-skills/blob/main/plugin/skills/code-reviewer/SKILL.md
- https://github.com/Jeffallan/claude-skills/blob/main/plugin/skills/secure-code-guardian/SKILL.md and api-designer/SKILL.md (downloaded, not read)

alirezarezvani/claude-skills:
- https://github.com/alirezarezvani/claude-skills (tree listing)
- https://github.com/alirezarezvani/claude-skills/blob/main/.gemini/skills/cs-backend-review/SKILL.md
- https://github.com/alirezarezvani/claude-skills/blob/main/engineering-team/skills/senior-backend/SKILL.md
- https://github.com/alirezarezvani/claude-skills/blob/main/engineering-team/skills/security-pen-testing/SKILL.md
- https://github.com/alirezarezvani/claude-skills/blob/main/engineering-team/skills/adversarial-reviewer/SKILL.md
- https://github.com/alirezarezvani/claude-skills/blob/main/engineering/skills/performance-profiler/SKILL.md
- senior-security/SKILL.md and engineering/skills/api-design-reviewer/SKILL.md (downloaded, not read)

Lists and other skills:
- https://github.com/ComposioHQ/awesome-claude-skills (README)
- https://github.com/travisvn/awesome-claude-skills (README)
- https://github.com/BehiSecc/awesome-claude-skills (README, Security and Web Testing section)
- https://github.com/agamm/claude-code-owasp/blob/main/.claude/skills/owasp-security/SKILL.md
- https://github.com/BehiSecc/VibeSec-Skill/blob/main/SKILL.md
- https://github.com/openai/skills/blob/main/skills/.curated/security-best-practices/SKILL.md (and tree listing)
- https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/security-devsecops-ssdls-appsec.mdc (and tree listing)

Our earlier skills (local git, commit af64645, read only, nothing restored):
- `git -C C:/Projects/agent-skills ls-tree -r --name-only af64645 skills/backend skills/security skills/checkprod`
- skills/backend/SKILL.md, references/review.md, references/checklist.md, references/build-rules.md (headings), references/load-testing.md
- skills/security/SKILL.md, references/validation.md, references/reporting.md, references/code-review.md, templates/finding-template.md
- skills/checkprod/SKILL.md, references/checklist.md (headings)

Standards:
- https://top10.owasp.org/2025 (redirected from https://owasp.org/Top10/2025/)
- https://api-security.owasp.org/editions/2023/en/0x11-t10 (redirected from https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
- https://github.com/OWASP/ASVS/tree/master/5.0/en (chapter list)
- https://raw.githubusercontent.com/OWASP/ASVS/master/5.0/en/0x11-V2-Validation-and-Business-Logic.md
- https://raw.githubusercontent.com/OWASP/ASVS/master/5.0/en/0x13-V4-API-and-Web-Service.md
- https://raw.githubusercontent.com/OWASP/ASVS/master/5.0/en/0x17-V8-Authorization.md
- https://raw.githubusercontent.com/OWASP/ASVS/master/5.0/en/0x24-V15-Secure-Coding-and-Architecture.md
- https://raw.githubusercontent.com/OWASP/ASVS/master/5.0/en/0x25-V16-Security-Logging-and-Error-Handling.md
- https://cwe.mitre.org/top25/ (states 2026 is the latest edition)
- https://cwe.mitre.org/top25/archive/2026/2026_cwe_top25.html
- https://cwe.mitre.org/top25/archive/2025/2025_cwe_top25.html and https://cwe.mitre.org/top25/archive/2025/2025_top25_list.html
- https://sre.google/sre-book/evolving-sre-engagement-model/
- https://sre.google/sre-book/launch-checklist/
- https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html
- https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/design-interactions-in-a-distributed-system-to-prevent-failures.html
- https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/design-interactions-in-a-distributed-system-to-mitigate-or-withstand-failures.html
- https://12factor.net/
- https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel05.md returned 404

### Gaps in this research

- AWS security and performance efficiency pillars were not opened, only reliability. The AWS reliability whitepaper says it is kept for historical reference and points to the framework whitepaper, which was not opened.
- ASVS 5.0 chapters V1, V5, V6, V7, V9 to V14 were not opened. ASVS 6.x, 7.x and 14.2.1 IDs above come from the OWA skill's summary.
- Reference folders of JA, AR, TOB (other than fp-check) and CF companions beyond the files listed were not opened.
- The CWE 2026 and OWASP Top 10 2025 pages show no release date.
- No published skill covers a full backend production-readiness audit with execution end to end. The closest are our own old OB plus OC and the execution discipline of TOB-PB and TOB-PPV.
- Cursor and Codex rules for backend review: only one Cursor DevSecOps rule and the OpenAI security-best-practices skill were found and read. The Cursor `pr-review` and `go-backend-scalability` rules were seen in the tree but not opened.
