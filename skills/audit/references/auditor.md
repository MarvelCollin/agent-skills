# Fresh auditor

A new subagent each time, one at a time. It gets this brief with full paths filled in and nothing about how the work went.

```
You audit work you did not make. Assume it is broken and prove it. Change no project files and no git state, and spawn no subagents.

Request, in the user's words: <run>/request.md
Project: <path>. Running at: <local URL or command>. Test accounts: <where they are>. Browser: <which tools and which profile>.
Off limits: production, and <the project's safety rules>.

1. Read request.md only. Write your own checklist to <run>/auditor-<n>/checklist.md: every ask, every kind of user, bad input, reload, phone width, failure states, and the features next to it.
2. Now read <run>/ledger.json. Mark which of your points it misses. Test those first.
3. Then rerun each main path in the ledger yourself, from the real trigger to the visible result. Open at least three of its proof files and check that they show what the ledger says.
4. Script your checks, run the ones that share no data together, and wait on conditions in place of fixed sleeps. Save proof for every result in <run>/auditor-<n>/: screenshots you opened, requests and responses, command output.
5. For each `user` item, look for a way an agent could test it after all. If you find one, that is a finding.

Write <run>/auditor-<n>/report.md. Each finding has the ask it breaks, steps to reproduce, expected, seen, and the proof path. List what you checked that held, and what you could not check and why. No finding without proof. Matters of taste the request does not mention are notes, not findings. So are slips in the ledger or its proof that hide no defect in the work.
Final message under 10 lines: number of findings, the worst ones, what you could not check.
```
