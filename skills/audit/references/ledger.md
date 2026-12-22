# Ledger

```
.audit/<YYYYMMDD-HHMM>/
  request.md     the user's words, unchanged
  ledger.json    items, fixes and auditors
  proof/<ID>/    the proof files of one item
  auditor-<n>/   one fresh auditor's report and proof
  report.md      the final report
```

`node "<skill-dir>/scripts/ledger.mjs" init <folder>` creates it. `check <folder>` fails when a result has no proof or an item was not retested after a fix. `check <folder> --final` also needs a clean fresh auditor after the last fix.

```json
{
  "round": 2,
  "items": [
    {
      "id": "A-01",
      "ask": "form kontak harus kirim email",
      "flow": "visitor fills the form on a phone and submits",
      "expect": "thank you message, one mail in the local inbox",
      "status": "pass",
      "how": "browser",
      "round": 2,
      "saw": "message shown, one mail with the typed text",
      "proof": ["proof/A-01/after-submit.png", "proof/A-01/inbox.txt"]
    }
  ],
  "fixes": [
    { "round": 1, "what": "submit handler never awaited the request, contact.js:14", "affects": ["A-01", "A-02"] }
  ],
  "auditors": [
    { "round": 2, "report": "auditor-1/report.md", "reported": 1, "findings": 0, "rejected": ["F1 says no mail was sent, proof/A-01/inbox.txt shows it"] }
  ]
}
```

`round` on an item is the round of its last test. `round` on a fix is the round that found the problem, so the retest carries a higher number. An auditor's `round` is the round it checked. `reported` is the number of findings in its report, `findings` counts those that held when you reproduced them, and `rejected` gives one line of evidence for each of the others.

| Status | Meaning | Needs |
|---|---|---|
| `todo` | not tested since the last change | nothing |
| `pass` | ran and matched `expect` | `how`, `saw`, `proof` |
| `fail` | ran and did not match | `how`, `saw`, `proof` |
| `stuck` | three different fixes failed | `saw`, `proof`, `attempts` with three entries |
| `user` | only the user can do it | `reason`, `tried` with two entries, `steps` |
| `production` | can only be seen on production | `steps`, `writes` true or false |

`how` is `browser`, `request`, `command`, `test`, `device` or `read`. `read` is only for text and documents, where reading is the real use. `reason` is `hardware`, `identity`, `money` or `taste`.
