# Agent Skills
![License](https://img.shields.io/github/license/MarvelCollin/agent-skills) ![Last commit](https://img.shields.io/github/last-commit/MarvelCollin/agent-skills) ![Claude Code](https://img.shields.io/badge/Claude%20Code-plugin-8A2BE2)

Four Claude Code skills that prove their own work. `/audit` tests whatever you asked for last by running it, fixes it and tests again until it holds. Two are for web design that does not look AI-made: one builds a new site from real award-winning references, the other cleans the AI look out of a site you already have. The fourth audits a backend by running it and fixes what it proves. All of them end the same way: a fresh reviewer audits and Claude fixes, again and again, until it is good.

## Skills

| Skill | Usage | What it does |
|-------|-------|--------------|
| `/audit` | `/audit [what to audit]`, or the word audit in any request | Turns your last request into a list of every flow, tests each one for real (browser, Docker, requests, commands) with saved proof, fixes what fails and tests again until a fresh auditor finds nothing. Asks before it touches production |
| `/create-creative-design` | `/create-creative-design <what to make> [normal\|3d] [auto]` | Researches real sites on Awwwards, CSS Design Awards, Godly and Dribbble in a real browser, plans an idea from your subject, builds it (with a three.js scene in `3d` mode), then loops audit and fix with a new critical reviewer each round until it scores wow |
| `/anti-slop` | `/anti-slop <path-or-url> [polish\|restyle\|redesign\|rebuild] [auto]` or `/anti-slop <url> score` | Finds every AI design tell in an existing site, gives it a slop score, then removes the tells inside the scope you choose, keeps every feature working, and loops audit and fix until a fresh reviewer finds it clean |
| `/backend-audit` | `/backend-audit [path] [local-url] [area ...] [auto] [audit-only]` | Maps every route and job, runs the app, proves each bug with a request that reaches the bad code (authorization, injection, secrets, races, N+1, timeouts and more), has a fresh verifier confirm it, then fixes each one with a test that fails before and passes after, until a fresh re-auditor finds nothing open |

## How they work

```
research  ->  plan  ->  you say go  ->  build or fix  ->  audit  ->  fix  ->  audit ...  ->  report
```

- **Research** for the design skills happens in a real browser. They use the chrome-devtools MCP server. If it is missing they ask to install it, if it cannot connect they ask you to allow remote debugging, and they can use a separate browser profile so your own tabs stay untouched.
- **The plan** is shown once: the references, the idea and what will change. After your go they run to the end.
- **Audits** are done by a new subagent each round, one that did not do the work and never sees Claude's opinion of it. It works in a real browser through chrome-devtools, saves a screenshot, trace or measurement as proof for every finding and every pass, scores like an Awwwards juror (design 40%, usability 30%, creativity 20%, content 10%) and ranks every finding. Claude checks that proof (opens the screenshots, reproduces a finding) before it fixes anything, and a report without proof is thrown away and redone.
- **The inspector** (`skills/anti-slop/scripts/inspect.mjs`) opens the page in a headless Chrome at 1440, 768 and 390, measures it against the rules and writes screenshots. `lint.mjs` scans the source.

### `/audit`

```bash
/audit                                    # the last thing you asked for
/audit the checkout and the invoice mail
add a contact form, then audit            # does the work first, then audits it
```

Every flow of the request gets a row in `.audit/<run>/ledger.json`: each kind of user, bad input, reload, phone width, failure states and the features next to it. A row passes only with a proof file from a real run, and `scripts/ledger.mjs check` refuses a pass without proof, a fix that was not tested again and an audit without a clean fresh auditor. Production is never touched before you say yes. You only get a step to do yourself when it needs your hardware, identity, money or taste, with the other routes Claude tried written next to it.

It is done when no row is untested or failing and a new auditor who did not do the work finds nothing after the last fix. A row that survives three different fixes is reported as stuck.

To make the word audit start it in every session, also when the skill list is too long to show descriptions, add this line to your `~/.claude/CLAUDE.md`:

```
- A message that contains the word audit (also "auditnya", "diaudit"): finish any work it asks for, then run the `audit` skill on it.
```

### `/create-creative-design`

```bash
/create-creative-design a portfolio for a ceramic studio in Stoke-on-Trent
/create-creative-design landing page for a tide-aware boatyard scheduling app 3d
/create-creative-design a booking site for a sauna club in Vienna auto
```

`normal` builds with motion and real pictures. `3d` adds a real-time three.js scene that carries the idea, with compressed models, a phone version, fallbacks for reduced motion and no WebGL, and a 55 fps budget on a throttled phone. `auto` skips the one question about references and plan.

It is done when every audit area scores 8 or more, the overall is 8.5 or more, no High or Medium finding is open and the inspector reports 0 FAIL, or after 5 rounds with a list of what is left.

#### Examples

Two sites made with the workflow this skill packages: references studied live on Awwwards and other galleries and mixed, a plan, a three.js scene in `3d` mode, then rounds of fresh critical reviewers and fixes. Both are fictional brands built for a portfolio. Click a preview for the full walkthrough.

| Hollin, custom springs (B2B, 3D configurator) | Hirple, physiotherapy clinic (3D body map, booking) |
|---|---|
| [![Hollin: change the spring and watch the 3D model and the safe load update](docs/examples/hollin.gif)](docs/examples/hollin.mp4) | [![Hirple: point at the part that hurts on a 3D body](docs/examples/hirple.gif)](docs/examples/hirple.mp4) |
| Buyers size their own spring, watch it update in 3D, press it to see the load it takes, then ask for a price. [Live landing page](https://hollin-springs.vercel.app/) | Patients point at the part that hurts on a 3D body, read what usually causes it, and book the right therapist. [Live landing page](https://hirple.vercel.app/) |

### `/anti-slop`

```bash
/anti-slop https://example.com score      # slop score only, changes nothing
/anti-slop . polish                       # tokens, copy, icons, shadows, details
/anti-slop src/app restyle                # also palette, type, components, motion
/anti-slop . redesign                     # also layout and composition from new references
/anti-slop . rebuild                      # also the visual identity and the copy voice
```

| Scope | May change | Keeps |
|---|---|---|
| `polish` | spacing, radius, shadows, gradients, type sizes, contrast, focus, icons, stock copy | layout, components, palette hues, fonts, pictures, motion |
| `restyle` | plus palette, fonts, component styling, picture treatment, motion | layout, section order, component structure, content order |
| `redesign` | plus section layouts, hero, navigation, section order, new pictures | content, facts, routes, features, flows, brand name and logo |
| `rebuild` | plus visual identity and copy voice | facts, routes, features, flows, brand name and logo |

Every scope keeps routes, data, features, forms, payments, tracking and facts, and accessibility and SEO only get better. It works on a new `anti-slop-<date>` branch, checks a parity list of every route, form and control before and after, and ends with before and after screenshots and the slop score change.

### `/backend-audit`

```bash
/backend-audit                                   # this project, all areas, ask before fixing
/backend-audit . http://localhost:3000 authz data
/backend-audit services/api audit-only           # findings and report, no fixes
/backend-audit . auto                            # fix without the checkpoint
```

Reading code only gives leads. A lead becomes a finding when a saved repro request reaches the bad line twice (a `REACHED` marker in both runs) and a control run shows the safe case behaves, and a separate verifier agrees. A fix counts when its test fails before the fix, passes after it and fails again when the fix is reverted. `scripts/evidence.mjs check` refuses any finding or pass without its proof files. It runs locally on your own code only, backs up the database first and never touches a live third-party system.

It is done when every route and job in the ledger is covered, every confirmed Critical, High and Medium finding is fixed with red, green and revert runs, a fresh fix reviewer marks every fix addressed, a fresh re-auditor finds nothing new, the full test suite is green and the same load test was run before and after, or after 5 rounds with a list of what is left.

## Installation

```bash
claude plugin marketplace add MarvelCollin/agent-skills
claude plugin install agent-skills@marvelcollin
```

Or copy the skills into your personal skills folder. `create-creative-design` uses the rules and scripts in `anti-slop`, so copy them together. `audit` uses the browser guide in `anti-slop`. `backend-audit` stands alone:

```bash
git clone https://github.com/MarvelCollin/agent-skills
cp -r agent-skills/skills/audit agent-skills/skills/anti-slop agent-skills/skills/create-creative-design agent-skills/skills/backend-audit ~/.claude/skills/
```

Requirements: Node 22 or newer and an installed Chrome, Edge or Chromium for the inspector. The chrome-devtools MCP server for research:

```bash
claude mcp add chrome-devtools --scope user -- npx -y chrome-devtools-mcp@latest
```

## Tests

```bash
bash tests/run-tests.sh               # scripts, links and prose rules, plus one inspector run
SKIP_BROWSER=1 bash tests/run-tests.sh
```

## Credits

- The inspector, lint, scene and picture scripts come from [taste-skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx (MIT), adapted for these skills.
- `/backend-audit` follows research on published audit skills and methods, among them [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill), [anthropics/claude-code-security-review](https://github.com/anthropics/claude-code-security-review), the fp-check skill in [trailofbits/skills](https://github.com/trailofbits/skills), OWASP ASVS and the API Security Top 10, rewritten in our own words.
- The tells catalog (`skills/anti-slop/references/tells.md`) and the workflow merge research from 69 sources and 17 published design skills, among them taste-skill, [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus (Apache 2.0), Anthropic's frontend-design skill, [Hallmark](https://github.com/Nutlope/hallmark), [unslop](https://github.com/heydamir/unslop), [unslop-anything](https://github.com/erkamyaman/unslop-anything), [Uncodixfy](https://github.com/cyxzdev/Uncodixfy), [vibecoded-design-tells](https://github.com/JCarterJohnson/vibecoded-design-tells) and [design-slop-cop](https://github.com/AdrianKrebs/design-slop-cop), rewritten in our own words.

## License

MIT
