# Evidence

Every finding and every pass points at files made by commands that ran in this audit. A claim without its files is not a finding and not a pass.

## Folder

```
backend-audit/<YYYYMMDD>/
  scope.md          target, commit, local URL, database backup, accounts, out of scope
  map.md            routes, jobs, outbound calls, hot paths
  ledger.json       units of work and their status
  notes.md          dropped leads with the deciding line
  progress.md       where the audit stands
  baseline/         build log, test run, one file per tool, not-run.txt
  evidence/<ID>/    one folder per finding (F-001) and per pass (P-001)
  findings.json     every finding record
  passes.json       every pass record
  plan.md           fixes in order
  rounds/<n>/       each fix reviewer and re-auditor report with their own runs
  report.md         the final report
```

`node <skill-dir>/scripts/evidence.mjs init <folder>` creates it. `node <skill-dir>/scripts/evidence.mjs check <folder>` fails when a record is missing a required field or file.

## A finding folder

```
evidence/F-001/
  repro.sh            or repro.ps1 or repro.mjs, rerunnable, prints REACHED right before its check,
                      exits 1 while the defect is present and 0 once fixed
  control.sh          a harmless run of the same harness that passes before and after the fix
  run-1.txt run-2.txt two runs on the unchanged code
  http/               request and response per principal, tokens redacted
  measure/            query logs and counts, EXPLAIN, load test summaries, before and after
  verify.txt          the fresh verifier's own run and verdict
  test-red.txt test-green.txt test-revert.txt    the fix proof
  repro-after.txt     the repro after the fix, exit 0
```

Each `run-*.txt` starts with the command, working directory, commit, UTC time, exit code and elapsed time, then stdout and stderr. A run without the `REACHED` line proves nothing: a build error or import failure also exits nonzero.

## Records

`findings.json` is a list of:

```json
{
  "id": "F-001",
  "state": "confirmed",
  "check": ["Z1"],
  "refs": ["API1:2023", "CWE-639"],
  "title": "Any user can read another user's invoice by id",
  "trace": ["routes/invoices.ts:22 GET /invoices/:id", "services/invoice.ts:41 findById(id) without owner"],
  "principal": "any signed in user",
  "impact": "reads every invoice of every customer",
  "severity": "critical",
  "evidence": "evidence/F-001",
  "fix": "scope the query by owner in services/invoice.ts:41",
  "status": "open",
  "verifier": "fresh verifier round 1"
}
```

`state` is `confirmed`, `needs_validation` (with `missing`: the exact fact and how to get it) or `rejected` (with `reason`: the deciding line). Only confirmed records get a `severity`. `status` moves from `open` to `fixed` to `verified`, or to `not_ready` after three failed attempts.

`passes.json` is a list of:

```json
{ "id": "P-001", "check": "A1", "scope": "all 46 routes in map.md", "method": "http", "evidence": "evidence/P-001", "result": "pass" }
```

`method` is `http`, `test`, `tool`, `measure` or `source`. `source` alone is allowed only for checks that cannot be run (the choice of password hash algorithm when no user can be created), and the report marks those as source checked. `result` is `pass` or `not_verified` (with `blocker`).

## Severity

Severity never goes above what the proof showed.

| Severity | Meaning |
|---|---|
| critical | cross-tenant or cross-user data exposure, account takeover, data loss, money lost, or an outage under normal load |
| high | a control fully defeated for an action with real consequences, an outage or severe slowdown at expected peak, secrets in logs |
| medium | a control weakened, degradation at growth, missing limits that a determined user can abuse |
| low | hygiene and defence in depth |

## Checking someone else's proof

Before you act on a verifier's, reviewer's or re-auditor's report:

1. `evidence.mjs check` passes on the folder.
2. Open three cited files and confirm they say what the report says.
3. Rerun one repro yourself and compare.

A report that fails any of these is rejected and the round runs again with a new subagent.

## Report

`report.md`: scope and commit, counts by severity and state, each confirmed finding (title, severity, trace, proof paths, fix, status), the pass list with proof paths, before and after numbers for the load test and the slowest queries, `needs_validation` items with what would settle them, tools not run, and what is out of scope. Never print a secret. Name the key and the file.
