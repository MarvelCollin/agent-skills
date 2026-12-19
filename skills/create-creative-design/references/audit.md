# Audit

Two parts: your own self check before anyone else looks, then rounds of fresh reviewers until the wow bar is met. Both follow `<anti-slop>/references/evidence.md`: a real browser, proof for every finding and every pass, and your check of the proof before you act on a report.

## Self check

Do each in the chrome-devtools browser, at 1440 and at 390 with touch emulated, and save the proof in `design/audits/self/`:

1. Load fresh five times. The first screen never flashes, jumps or shows a blank frame, and the title is readable at once.
2. Scroll slowly to the end, then fast down and fast up. No blank band, no flicker, no stuck scroll, no element lagging behind (rounded or masked pictures are the usual suspects).
3. Resize the window in the middle of an animation. The layout settles with no jump.
4. Reload halfway down the page. It lands at the same place in the same state.
5. Turn on reduced motion. Every section is complete and still.
6. Use every link, button, form and control once, including with the keyboard. Visible focus on each.
7. Console and network: no errors, no failed requests.
8. `node <anti-slop>/scripts/inspect.mjs <url>`: 0 FAIL. Read every screenshot it wrote.

## Reviewer brief

Start one new subagent per round with this brief, filled in. Never tell it what you think of the site, and never reuse a reviewer.

```
You are a very critical, independent reviewer: an Awwwards juror, a senior UX designer and a real visitor in one. Review only. Change no files, no data and no git state, and spawn no subagents.

Site: <url>. Source: <path>. Plan: <path>/design/plan.md. References: <path>/design/reference-notes.md.
Brief: <the user's brief in one sentence>. Mode: <normal|3d>. Scope: <pages, widths, what is out of scope>.
Browser: <the chrome-devtools route from <anti-slop>/references/browser.md, with exact tool names>. Open your own page and close it at the end. Save every screenshot, trace and note in <path>/design/audits/round-<n>/.
Evidence rules: <anti-slop>/references/evidence.md, follow them exactly.
Already checked and fine, skip: <what earlier rounds proved and did not change since>.

Look:
- Every page at 1440, 768 and 390, and 1280 and 1920 for the first screen. Real wheel scrolling, slow and fast, both ways. Capture the first two seconds of load and each scroll scene as frames.
- Hover, click, drag, open, send every form empty and filled, keyboard only, reduced motion.
- Open the reference sites' home pages and compare side by side. Say where this site is weaker.
- Run node <anti-slop>/scripts/inspect.mjs <url> and read <anti-slop>/references/tells.md. Every tell you find is a finding.
- <3d only> Performance traces scrolling past the scene at 1440 and at 390 with 4x CPU throttling. Test the no-WebGL and reduced motion fallbacks.

Judge as <the visitor the site is for>, as a client deciding whether to hire the maker, and as a juror: first impression, offer clear in five seconds, idea, composition and space, type, colour, pictures, motion, copy, consistency, originality, usability, performance feel.

Report, written to <path>/design/audits/round-<n>/report.md, every claim with its proof as evidence.md says:
1. Scores 1 to 10 with one line each: design, usability, creativity, content, motion<, 3d>. Weighted overall: design 40%, usability 30%, creativity 20%, content 10%. 9 means it beats its references. Do not be generous, and do not invent problems to seem strict.
2. Findings ranked High (a visitor notices and thinks less of it), Medium, Low. Each with page, element or scroll position, width, what is wrong, evidence (screenshot path or code line), and a concrete fix. Separate bug, ugly and nice to have.
3. The three weakest sections and exactly how to raise each to wow.
4. What must not change, and what you could not check.
Final message under 25 lines: the scores, the High and Medium count, and the report path.
```

## Between rounds

- Check the report's proof as evidence.md says before fixing anything.
- Fix every High and Medium, then the Lows that are cheap, in ranked order. Commit each fix and save its after proof in the browser at the finding's width.
- A finding you reject needs a written reason in `design/progress.md`, and the next reviewer gets it under "already decided".
- Tell the next reviewer what passed and did not change, so it spends its time on what is new.
- A score that drops between rounds is a regression: find the commit that caused it before fixing anything else.
