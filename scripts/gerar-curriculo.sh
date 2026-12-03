#!/bin/bash
# Gera os PDFs do currículo a partir da página /curriculo.
# Uso (Git Bash, com o site rodando em localhost:3000): bash scripts/gerar-curriculo.sh
cd "$(dirname "$0")/.." || exit 1
BASE="${1:-http://localhost:3000}"
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
PERFIL="$(mktemp -d)"

gerar() {
  "$EDGE" --headless=new --no-first-run --user-data-dir="$(cygpath -w "$PERFIL")" \
    --no-pdf-header-footer --virtual-time-budget=8000 \
    --print-to-pdf="$(cygpath -w "$PWD/public/$2")" "$BASE$1" </dev/null >/dev/null 2>&1
  ls -l "public/$2"
}

gerar /curriculo curriculo-mariane-belini.pdf
gerar /en/curriculo mariane-belini-resume.pdf
rm -rf "$PERFIL"
