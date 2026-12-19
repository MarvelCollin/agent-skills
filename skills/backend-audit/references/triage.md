# Triage

Models see bugs where there are none and rate them too high. Every lead passes this gate before you spend time proving it, and again before it is recorded as confirmed.

## The gate

1. **One sentence.** Input, sink, missing control, impact. Half of false leads fall apart here.
2. **Five parts or drop it.** Who the attacker or trigger is, the input they control, the path with `file:line` per step, the control that is missing or wrong, the result for a real asset.
3. **Before and gain.** What the actor can already do without the defect, and what the defect adds. No gain means rejected. An admin doing admin things is not an escalation.
4. **Controls elsewhere.** Check global middleware, a base repository scope, ORM defaults, database constraints, the gateway and framework defaults before calling a control missing. When one covers it, drop the lead and write that line in `notes.md`.
5. **Reachable.** A real request, job or deploy path reaches it. Dead code and test-only code are notes, not findings.
6. **Not by design, but not excused by a comment.** A TODO that calls it known is still a finding.
7. **Root cause named,** so the fix is specific. One root cause with several entry paths is one finding with the strongest trace.

## Common false positives

- Environment variables and command line flags are trusted input.
- Random UUIDs are not guessable ids (sequential ids are).
- Template engines and React escape by default, unless raw output is used.
- Logging a URL is fine. Logging a token, password or personal data is not.
- SSRF matters only when the user controls the host or scheme.
- A pattern that looks dangerous is not a finding until a run shows the effect.
- Concurrency bugs need proof that two requests can really interleave there.
- Defence in depth missing behind a working primary control is low at most.

Unlike security-only reviewers, keep these in scope: denial of service, rate limits, resource exhaustion, leaks, outdated dependencies and missing audit logs. A production backend fails on all of them.

## Proof rules

- Reproduce on the unchanged code, twice.
- `REACHED` printed right before the check. A run without it proves nothing.
- A harmless control run that passes before and after the fix, so a broken harness is not read as a bug.
- Two different failing cases for a class of bug (two routes for missing ownership, two queries for N+1).
- A fresh verifier reruns the unchanged repro without your notes. If it cannot reproduce it, the state is `needs_validation`, not confirmed.
- A timeout, missing marker or setup failure is a gap, never a pass.
- Zero findings from a tool means check that it ran on the right files with the right rules, not that the code is clean.
- Do not force findings. A clean area with passes and proof is a good result.
