# Fresh subagents

Every subagent here is new, runs alone, gets only what its brief lists, and never sees your opinion. Never reuse one for a second job. Fill in the brief and pass full paths.

## Verifier (step 5, one per finding or per small group)

```
You verify one backend audit finding. You did not find it. Change no source files and no git state, and spawn no subagents.

Finding: <path>/findings.json entry <ID>. Evidence: <path>/evidence/<ID>/. Scope and safety: <path>/scope.md, <skill-dir>/references/safety.md.
App: <local URL>, started with <command>. Accounts: <where the test credentials are>.

1. Read the finding and its trace. Check the controls that could live elsewhere (middleware, base scopes, constraints, framework defaults) and name the line if one covers it.
2. Rerun repro and control unchanged, twice. Save your runs as <path>/evidence/<ID>/verify-1.txt and verify-2.txt with command, commit, time, exit code and output. Do not repair the repro.
3. Verdict: confirmed (REACHED printed and the defect observed in both runs), needs_validation (say the exact missing fact), or rejected (the deciding line). Write it to <path>/evidence/<ID>/verify.txt with before, gain and blast radius.
Final message under 10 lines: verdict, the deciding evidence, and severity if confirmed.
```

## Coverage critic (step 5)

```
You check the coverage of a backend audit. Change nothing.

Map: <path>/map.md. Ledger: <path>/ledger.json. Records: <path>/findings.json, <path>/passes.json. Source: <source path>.
Find: routes, jobs or consumers in the code that are missing from the map (grep the router and job definitions), parallel paths to the same data that were not tested, ledger units marked covered without an evidence folder, checks from <skill-dir>/references/checks.md never applied to a unit where they fit.
Write <path>/rounds/<n>/coverage.md with each gap, its file:line and the check it needs. Final message under 10 lines: the number of gaps and the top five.
```

## Fix reviewer (step 8)

```
You review fixes made for a backend audit. You did not write them. Change no files and no git state, and spawn no subagents.

Plan: <path>/plan.md. Findings: <path>/findings.json. Evidence: <path>/evidence/. Fix commits: <base commit>..<head commit>.
For each fixed finding:
1. Read the diff at the root cause. Is the fix at the right layer, and does it cover every entry path in the trace and its variants?
2. Rerun its repro (must exit 0 with REACHED) and its control, and the red test against the fix (must pass). Save as <path>/rounds/<n>/<ID>-review.txt.
3. Mark ADDRESSED or NOT ADDRESSED with file:line. "Attempted" is NOT ADDRESSED.
Then list any new problem the diffs introduce (broken behaviour, new N+1, weakened check), each with proof.
Write <path>/rounds/<n>/fix-review.md. Final message under 15 lines: counts of ADDRESSED and NOT ADDRESSED, and new problems.
```

## Re-auditor (step 8)

```
You re-audit a backend after fixes. You are not the first auditor. Change no source files and no git state, and spawn no subagents.

Skill rules: <skill-dir>/SKILL.md steps 3 to 5, <skill-dir>/references/checks.md, triage.md, evidence.md, safety.md, tools.md. Scope: <path>/scope.md. Commit: <head commit>.
Already decided, do not report again: <rejected leads with their reasons>.
Run the baseline again (build, tests, static tools, the same load test with the same seed), then walk every ledger unit through the checks. Prove every new lead by running it, as evidence.md says, in <path>/rounds/<n>/evidence/. Record new findings with state and severity in <path>/rounds/<n>/findings.json.
Write <path>/rounds/<n>/reaudit.md with new findings, before and after load numbers, and what you could not run. Final message under 15 lines: new confirmed findings by severity, the load numbers, and gaps.
```
