# Browser

Research and audits need a real browser: motion, WebGL, scroll scenes and hover states never show in fetched HTML. Use the first route that works, in this order, and tell the user in one line which one you use.

## 1. chrome-devtools MCP (preferred)

Look for the `mcp__chrome-devtools__*` tools (load them with ToolSearch, query `chrome-devtools`). If they exist, open your own page with `new_page`, take one screenshot and close it again.

- **Not installed.** Ask the user for permission, then install it for their user scope:

  ```bash
  claude mcp add chrome-devtools --scope user -- npx -y chrome-devtools-mcp@latest
  ```

  MCP tools load when a session starts, so the user restarts Claude Code (or reconnects with `/mcp`) and runs the skill again. Say so plainly and stop until then.

- **Installed but it cannot connect.** When the server attaches to the user's running browser, the browser has to allow it. Ask the user to allow remote debugging: the popup the browser shows, or the switch on `chrome://inspect/#remote-debugging` (in Brave `brave://inspect/#remote-debugging`, in Edge `edge://inspect/#remote-debugging`). Then retry once.

- **The user's own browser is busy or private.** Work in a separate profile so their tabs, logins and history stay untouched. Either add a second server that starts its own temporary profile:

  ```bash
  claude mcp add chrome-devtools-test --scope user -- npx -y chrome-devtools-mcp@latest --isolated
  ```

  or start a second browser with its own profile and port and point a server at it:

  ```bash
  chrome --remote-debugging-port=9333 --user-data-dir="<temp folder>"
  claude mcp add chrome-devtools-test --scope user -- npx -y chrome-devtools-mcp@latest --browserUrl http://127.0.0.1:9333
  ```

  If the user already has a second server like this, use it.

## 2. Headless inspector (fallback)

`node <skill-dir>/scripts/inspect.mjs <url>` starts its own installed Chrome, Edge or Chromium headless with a throwaway profile, measures the page at 1440, 768 and 390 and writes screenshots. `<skill-dir>/scripts/scenes.mjs` photographs scroll scenes frame by frame. This covers audits of your own build. For research it shows layout and stills but not how motion feels, so say which effects you could only infer.

## Rules on every route

- Open your own page or context, and close it at the end. Never touch the user's other tabs.
- On a reference site open the home page and at most one or two pages a visitor reaches from the main navigation. No crawling, no forms, no sign in, no purchases.
- On a live site of the user's own, open only fixed URLs whose code you read. A plain GET can change data in old apps.
- Screenshots go in a folder git ignores (`design/shots/` with a `.gitignore` line).
