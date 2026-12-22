# Agent Skills

Claude Code plugin with one general audit skill, two design skills and one backend skill. Each skill lives in its own folder under `skills/` and becomes one slash command.

## Layout

```
.claude-plugin/plugin.json       Plugin manifest
.claude-plugin/marketplace.json  Marketplace entry for installing from GitHub
skills/audit/                    /audit, tests the last request: ledger format, auditor brief, ledger.mjs
skills/anti-slop/                /anti-slop and the shared base: tells catalog, craft floor, browser, research, inspector
skills/create-creative-design/   /create-creative-design, builds on the anti-slop base
skills/backend-audit/            /backend-audit, stands alone: checks, triage, safety, reviewer briefs, evidence.mjs
tests/fixtures/                  Slop and clean pages, and a small backend app with planted bugs
tests/run-tests.sh               Script, link and prose checks (SKIP_BROWSER=1 skips the inspector run)
```

## Conventions

- `anti-slop` is the single source of the design rules, the browser routes, the research method and the scripts. `create-creative-design` points at them as `<anti-slop>` (`${CLAUDE_SKILL_DIR}/../anti-slop`) and never copies them. Install and copy both skills together.
- Every SKILL.md has `name`, `description`, `when_to_use` and `argument-hint` frontmatter. Quote values that start with `[` or `{` or contain `: `.
- `${CLAUDE_SKILL_DIR}` only expands inside SKILL.md. Reference files write `<skill-dir>`.
- Every skill keeps the same Terse Chat section. Keep the copies identical.
- No semicolons and no em or en dashes in skill prose or in anything the skills tell Claude to write. The tests check it.
- Every step in a SKILL.md ends on a "Done when" line that can be checked.
- Every skill runs the same loop: research, plan, execute, audit, fix, audit, fix, until a done bar written as checkable conditions is met (with a round cap and a report of what is left).
- Audits are real and proven. A fresh subagent that did not make the work audits it, one at a time, by running the real thing (a browser through chrome-devtools for design, the running app, tests and real requests for backend), and every finding and every pass carries proof. The ordering agent checks the proof before acting on it. Design skills follow `skills/anti-slop/references/evidence.md`. `/audit` follows its own `references/ledger.md`, checked by `scripts/ledger.mjs`. `/backend-audit` follows its own `references/evidence.md`, and `scripts/evidence.mjs check` refuses a finding or a pass without its proof files.
- The scripts in `skills/anti-slop/scripts/` come from Leonxlnx/taste-skill (MIT, see `LICENSE-taste-skill.txt`) with paths and hint texts changed for this skill. Keep their own comments. When a rule changes in `lib/rules.mjs` or `lint.mjs`, update `references/tells.md` and the tests.
- Commit messages are one line, `type(scope): subject`, type `feat` or `fix`.
- Generated design folders and reports are gitignored, never committed.
