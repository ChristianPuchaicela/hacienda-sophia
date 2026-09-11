#!/usr/bin/env bash
# Verifica la sincronía entre specs/ (anchors declarados) y el código (@spec-anchor: usados).
# Uso: bash specs/scripts/check-anchors.sh [ruta-raiz-del-proyecto]
set -euo pipefail
ROOT="${1:-.}"
SPECS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "== Anchors declarados en specs/ =="
declared=$(grep -rhoP --exclude-dir=_templates '^anchor:\s*\K.*' "$SPECS_DIR" --include="*.md" | tr -d '"' | sort -u)
echo "$declared"

echo ""
echo "== Anchors referenciados en código (@spec-anchor:) =="
EXCLUDES=(--exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.next --exclude-dir=build --exclude-dir=.strapi --exclude-dir=.git --exclude-dir=generated)
used=$(grep -rhoP "${EXCLUDES[@]}" '@spec-anchor:\s*\K[^\s]+' "$ROOT" --include="*.ts" --include="*.tsx" 2>/dev/null | sort -u || true)
echo "$used"

echo ""
echo "== Anchors huérfanos en código (sin spec declarado) =="
comm -13 <(echo "$declared") <(echo "$used") || true

echo ""
echo "== Specs marcados 'implementado' sin ningún anchor usado en código =="
grep -rlP '^status:\s*implementado' "$SPECS_DIR" --include="*.md" 2>/dev/null | while read -r f; do
  a=$(grep -oP '^anchor:\s*\K.*' "$f" | tr -d '"')
  if ! grep -q "^$a$" <<< "$used"; then
    echo "  - $f (anchor: $a)"
  fi
done
