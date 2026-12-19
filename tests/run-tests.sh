#!/usr/bin/env bash
set -u
export LC_ALL=C.UTF-8
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SCRIPTS="$ROOT/skills/anti-slop/scripts"
FIX="$ROOT/tests/fixtures"
PASS=0
FAIL=0
pass() { PASS=$((PASS+1)); echo "ok   $1"; }
fail() { FAIL=$((FAIL+1)); echo "FAIL $1"; }

for f in "$SCRIPTS"/*.mjs "$SCRIPTS"/lib/*.mjs; do
  if node --check "$f" 2>/dev/null; then pass "syntax $(basename "$f")"; else fail "syntax $(basename "$f")"; fi
done

TMP="$(mktemp -d)"
cp "$FIX/slop.html" "$TMP/"
OUT="$(cd "$TMP" && node "$SCRIPTS/lint.mjs" . 2>&1)"; CODE=$?
[ $CODE -eq 1 ] && pass "lint fails the slop page" || fail "lint fails the slop page (exit $CODE)"
for id in gradient-text emoji lorem purple eyebrow copy cta-copy; do
  grep -q "\[$id\]" <<<"$OUT" && pass "lint finds $id" || fail "lint finds $id"
done
rm -f "$TMP/slop.html"; cp "$FIX/clean.html" "$TMP/"
OUT="$(cd "$TMP" && node "$SCRIPTS/lint.mjs" . 2>&1)"; CODE=$?
[ $CODE -eq 0 ] && pass "lint passes the clean page" || { fail "lint passes the clean page (exit $CODE)"; echo "$OUT" | tail -20; }
rm -rf "$TMP"

if [ "${SKIP_BROWSER:-0}" != "1" ]; then
  TMP="$(mktemp -d)"
  OUT="$(node "$SCRIPTS/inspect.mjs" "$FIX/slop.html" --out "$TMP" 2>&1)"; CODE=$?
  if grep -qi "no chrome\|could not find\|not found.*browser" <<<"$OUT"; then
    echo "skip inspector: no browser"
  else
    [ $CODE -eq 1 ] && pass "inspector fails the slop page" || fail "inspector fails the slop page (exit $CODE)"
    for id in icon-cards gradient-text focal-point headline-lines; do
      grep -q "\[$id\]" <<<"$OUT" && pass "inspector finds $id" || fail "inspector finds $id"
    done
    [ -f "$TMP/desktop-fold.jpg" ] && [ -f "$TMP/mobile-fold.jpg" ] && pass "inspector writes screenshots" || fail "inspector writes screenshots"
  fi
  rm -rf "$TMP" 2>/dev/null
fi

EV="$ROOT/skills/backend-audit/scripts/evidence.mjs"
node --check "$EV" 2>/dev/null && pass "syntax evidence.mjs" || fail "syntax evidence.mjs"
TMP="$(mktemp -d)"
node "$EV" init "$TMP/a" >/dev/null && [ -f "$TMP/a/scope.md" ] && [ -d "$TMP/a/evidence" ] && pass "evidence init creates the folder" || fail "evidence init creates the folder"
node "$EV" check "$TMP/a" >/dev/null 2>&1 && pass "evidence check passes an empty audit" || fail "evidence check passes an empty audit"
mkdir -p "$TMP/a/evidence/F-001" "$TMP/a/evidence/P-001"
printf 'echo REACHED\n' > "$TMP/a/evidence/F-001/repro.sh"
printf 'REACHED\nexit 1\n' > "$TMP/a/evidence/F-001/run-1.txt"
printf 'REACHED\nexit 1\n' > "$TMP/a/evidence/F-001/run-2.txt"
printf 'confirmed\n' > "$TMP/a/evidence/F-001/verify.txt"
printf '401\n' > "$TMP/a/evidence/P-001/anon.txt"
for f in test-red.txt test-green.txt test-revert.txt; do printf 'ok\n' > "$TMP/a/evidence/F-001/$f"; done
printf 'REACHED\nexit 0\n' > "$TMP/a/evidence/F-001/repro-after.txt"
cat > "$TMP/a/findings.json" <<'JSON'
[{"id":"F-001","state":"confirmed","check":["Z1"],"title":"Invoice readable by any user","trace":["a.ts:1"],"impact":"reads all invoices","severity":"critical","evidence":"evidence/F-001","status":"verified"}]
JSON
cat > "$TMP/a/passes.json" <<'JSON'
[{"id":"P-001","check":"A1","scope":"all routes","method":"http","evidence":"evidence/P-001","result":"pass"}]
JSON
printf '[{"id":"U1","area":"authz","status":"covered"}]\n' > "$TMP/a/ledger.json"
OUT="$(node "$EV" check "$TMP/a" 2>&1)" && pass "evidence check passes a proven audit" || { fail "evidence check passes a proven audit"; echo "$OUT"; }
printf 'exit 1\n' > "$TMP/a/evidence/F-001/run-2.txt"
OUT="$(node "$EV" check "$TMP/a" 2>&1)"; [ $? -eq 1 ] && grep -q "run-2.txt has no REACHED" <<<"$OUT" && pass "evidence check rejects a run without REACHED" || fail "evidence check rejects a run without REACHED"
printf 'REACHED\n' > "$TMP/a/evidence/F-001/run-2.txt"
rm "$TMP/a/evidence/P-001/anon.txt"
OUT="$(node "$EV" check "$TMP/a" 2>&1)"; [ $? -eq 1 ] && grep -q "P-001: pass without proof" <<<"$OUT" && pass "evidence check rejects a pass without proof" || fail "evidence check rejects a pass without proof"
printf '401\n' > "$TMP/a/evidence/P-001/anon.txt"
sed -i 's/"verified"}]/"open"}]/' "$TMP/a/findings.json"
OUT="$(node "$EV" check "$TMP/a" 2>&1)"; [ $? -eq 1 ] && grep -q "critical finding is open" <<<"$OUT" && pass "evidence check final stage needs fixes verified" || fail "evidence check final stage needs fixes verified"
node "$EV" check "$TMP/a" --stage verified >/dev/null 2>&1 && pass "evidence check verified stage allows open findings" || fail "evidence check verified stage allows open findings"
rm "$TMP/a/evidence/F-001/verify.txt"
OUT="$(node "$EV" check "$TMP/a" --stage verified 2>&1)"; [ $? -eq 1 ] && grep -q "no fresh verifier" <<<"$OUT" && pass "evidence check needs a verifier verdict" || fail "evidence check needs a verifier verdict"
rm -rf "$TMP" 2>/dev/null

for skill in "$ROOT"/skills/*/; do
  name="$(basename "$skill")"
  head -12 "$skill/SKILL.md" | grep -q "^name: $name$" && pass "$name frontmatter name" || fail "$name frontmatter name"
  for key in description when_to_use argument-hint; do
    head -12 "$skill/SKILL.md" | grep -q "^$key: " && pass "$name has $key" || fail "$name has $key"
  done
  while IFS= read -r link; do
    [ -e "$skill/$link" ] && pass "$name link $link" || fail "$name link $link"
  done < <(grep -rhoE "\]\((references|scripts|templates)/[^)#]+\)" "$skill" | sed -E 's/^\]\(//; s/\)$//' | sort -u)
  while IFS= read -r ref; do
    [ -e "$ROOT/skills/anti-slop/$ref" ] && pass "$name anti-slop ref $ref" || fail "$name anti-slop ref $ref"
  done < <(grep -rhoE "<anti-slop>/(references|scripts)/[A-Za-z0-9_-]+\.(md|mjs)" "$skill" | sed 's#<anti-slop>/##' | sort -u)
  if grep -rn --include=*.md -P "\x{2014}|\x{2013}" "$skill" >/dev/null; then fail "$name prose has no em or en dashes"; else pass "$name prose has no em or en dashes"; fi
  if grep -rn --include=*.md -P "[a-z\)]; [a-z]" "$skill" >/dev/null; then fail "$name prose has no semicolons"; grep -rn --include=*.md -P "[a-z\)]; [a-z]" "$skill" | head -5; else pass "$name prose has no semicolons"; fi
done

echo
echo "$PASS passed, $FAIL failed"
[ $FAIL -eq 0 ]
