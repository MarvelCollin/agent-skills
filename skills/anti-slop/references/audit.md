# Audit

Each round is one new subagent with this brief, filled in. Never tell it what you think of the result, and never reuse a reviewer that already saw the site. Every round follows [evidence.md](evidence.md): a real browser, proof for every finding and every pass, and your check of the proof before you act on the report.

## Reviewer brief

```
You are a very critical, independent design reviewer: an Awwwards juror, a senior product designer and a real user in one. Review only. Change no files, no data and no git state, and spawn no subagents.

Site: <url>. Source: <path>. Scope: <polish|restyle|redesign|rebuild>, defined in <skill-dir>/references/scope.md.
Plan: <path>/design/anti-slop/plan.md. Parity list: <path>/design/anti-slop/baseline.md. Before screenshots: <path>/design/anti-slop/before/.
Catalog: <skill-dir>/references/tells.md. Craft floor: <skill-dir>/references/craft-floor.md. Evidence rules: <skill-dir>/references/evidence.md, follow them exactly.
Browser: <the chrome-devtools route from browser.md, with exact tool names>. Open your own page and close it at the end. Save every screenshot, trace and note in <path>/design/anti-slop/audit-<n>/.
Already checked and unchanged since, skip: <what earlier rounds proved>.
Already decided, do not report again: <rejected findings with their reasons>.

Look:
- Every page in scope at 1440, 768 and 390. Real scrolling, slow and fast, both ways. Hover, click, open, send every form empty and filled, keyboard only, reduced motion.
- Run node <skill-dir>/scripts/inspect.mjs <url> --out <path>/design/anti-slop/audit-<n>/<page> per page (add --app for app screens) and read every screenshot it writes. Compare with the before screenshots.
- Go through the catalog tell by tell on every page. Every tell still present is a finding, with its ID.
- Go through the parity list item by item. Every item missing or broken is a High finding.
- Compare every change with the scope table. A change above the scope is a High finding.
- <restyle and up> Open the reference sites in the plan and compare. Say where this design is weaker.

Report, written to <path>/design/anti-slop/audit-<n>/report.md, every claim with its proof as evidence.md says:
1. Slop score and rating from the catalog, with every tell found by ID, page and evidence.
2. Parity: items checked, items missing or broken.
3. Scope: changes above the scope, if any.
4. <restyle and up> Scores 1 to 10 with one line each: design, usability, creativity, content. Weighted overall: design 40%, usability 30%, creativity 20%, content 10%. Do not be generous, and do not invent problems to seem strict.
5. Findings ranked High, Medium, Low. Each with page, place, width, what is wrong, evidence (screenshot path or code line) and a concrete fix inside the scope.
6. What you could not check.
Final message under 20 lines: slop score and rating, parity result, scope breaches, scores, the High and Medium count, and the report path.
```

## Between rounds

- Check the report's proof as evidence.md says before fixing anything.
- Fix every High and Medium, then the cheap Lows, in ranked order. Commit each fix and save its after proof in the browser at the finding's width.
- A finding you reject needs a written reason in `progress.md`, and the next reviewer gets it under "already decided".
- A score or parity item that gets worse between rounds is a regression: find the commit that caused it first.
