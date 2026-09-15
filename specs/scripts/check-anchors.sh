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
# auditoría 2026-09-14: además de .ts/.tsx, este repo ya usaba
# `@spec-anchor:` en YAML (# ...), shell (# ...), SQL (-- ...) y HTML/conf
# (<!-- ... -->) — ver CLAUDE.md ("o <!-- @spec-anchor: ... --> en
# archivos que no sean TS/TSX"). El checker original solo miraba .ts/.tsx
# (y con `grep -r --include=... --exclude-dir=...` combinando varios de
# cada uno — el grep de Git Bash en Windows (GNU grep 3.0) ignora los
# `--include` en silencio cuando hay varios mezclados con varios
# `--exclude-dir`, así que terminaba escaneando TODO el árbol, `.md`
# incluido). `find` + `xargs grep` evita esa combinación frágil de flags.
used=$(find "$ROOT" \
  \( -path '*/node_modules/*' -o -path '*/dist/*' -o -path '*/.next/*' -o -path '*/build/*' \
     -o -path '*/.strapi/*' -o -path '*/.git/*' -o -path '*/generated/*' -o -path '*/migrations/*' \) -prune -o \
  -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.yml' -o -name '*.yaml' -o -name '*.sh' -o -name '*.sql' -o -name '*.conf' \) \
  ! -name 'check-anchors.sh' \
  -print0 2>/dev/null \
  | xargs -0 grep -hoP '@spec-anchor:\s*\K[^\s]+' 2>/dev/null \
  | sort -u || true)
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
