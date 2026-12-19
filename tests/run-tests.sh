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
