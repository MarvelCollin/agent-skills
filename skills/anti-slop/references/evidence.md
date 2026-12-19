# Evidence

An audit counts only when it was done in a real browser and every claim in it can be checked. A finding without proof is a guess, and a pass without proof is a skipped check.

## The reviewer

- Works in a real browser through the chrome-devtools MCP route from `browser.md`: it opens every page in scope, scrolls, clicks, types, emulates the phone and takes its own screenshots. The headless inspector adds measurements on top and never replaces the browser.
- When no real browser route works, the report says "incomplete: no browser" at the top and the round does not count toward the done bar.
- Saves everything in the round's folder (`audit-<n>/`): screenshots named `<page>-<width>-<what>.png`, performance traces, console and network notes, the inspector output.

## What counts as proof

| Claim | Proof |
|---|---|
| Something looks wrong | A screenshot path at the stated width and scroll position, with the element named |
| Something moves wrong | A set of frames or a screencast, or a performance trace with the frame rate |
| Something is broken | The exact steps, the console error or failed request, and a screenshot of the result |
| A measured value (contrast, size, fps, CLS) | The number and where it came from: computed style, inspector line, trace |
| A code cause | `file:line` |
| Something passes | What was done, at which width, and the screenshot or measurement that shows it |

## Before accepting a report

The agent that ordered the audit checks it before acting on it:

1. Every cited file exists in the round's folder.
2. Open at least three cited screenshots and confirm they show what the report says.
3. Reproduce one High finding (or one pass claim when there is no High) yourself in the browser.

A report that fails any check is rejected and the round runs again with a new reviewer.

## After a fix

Each fix gets its own after proof: the same page, width and position as the finding, saved next to it as `<finding-id>-after.png` (or the new measurement). The next reviewer gets the list of fixes with their proof under "already fixed", and checks them again.
