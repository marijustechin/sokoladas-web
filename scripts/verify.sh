#!/usr/bin/env bash
# Viena atkuriama „Šokolado meistrų“ MVP patikros komanda.
#
# Ką daro:
#   1. patikrina dokumentacijos harness;
#   2. paruošia PostgreSQL (Docker), migracijas ir demo duomenis;
#   3. paleidžia tipų patikrą, lint, vienetinius testus ir produkcijos build'ą;
#   4. pakelia API ir web testiniais portais;
#   5. paleidžia Playwright pirkėjo ir administratoriaus scenarijus.
#
# Naudoja testinius portus (API 4100, WEB 3100), kad netrukdytų `pnpm dev`.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

API_TEST_PORT="${API_TEST_PORT:-4100}"
WEB_TEST_PORT="${WEB_TEST_PORT:-3100}"
BASE_URL="http://127.0.0.1:${WEB_TEST_PORT}"
API_URL="http://127.0.0.1:${API_TEST_PORT}"
LOG_DIR="${TMPDIR:-/tmp}/sokoladas-verify"
mkdir -p "$LOG_DIR"

PIDS=()
cleanup() {
  for pid in "${PIDS[@]:-}"; do
    kill "$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
}
trap cleanup EXIT

step() {
  printf '\n\033[1;33m▸ %s\033[0m\n' "$1"
}

if [ ! -f .env ]; then
  echo "Nėra .env — kopijuoju .env.example"
  cp .env.example .env
fi

# Užkrauname DEV konfigūraciją, kad e2e naudotų tuos pačius demo prisijungimus.
set -a
. ./.env
set +a

step "Dokumentacijos patikra"
./scripts/verify-docs.py

step "Priklausomybės"
pnpm install --frozen-lockfile

step "PostgreSQL"
docker compose up -d db
pnpm db:wait
pnpm db:deploy
SEED_SKIP_IF_INITIALIZED=0 pnpm db:seed

step "Sutarčių paketas"
pnpm --filter @sokoladas/contracts build

step "Tipų patikra"
pnpm typecheck

step "Lint"
pnpm lint

step "Vienetiniai testai"
pnpm test

step "Produkcijos build"
API_INTERNAL_URL="$API_URL" NEXT_PUBLIC_SITE_URL="$BASE_URL" NEXT_PUBLIC_DEMO_MODE=1 pnpm build

step "Testinio stack'o paleidimas"
API_PORT="$API_TEST_PORT" WEB_ORIGIN="$BASE_URL" node apps/api/dist/main.js \
  >"$LOG_DIR/api.log" 2>&1 &
PIDS+=("$!")

(
  cd apps/web
  API_INTERNAL_URL="$API_URL" NEXT_PUBLIC_SITE_URL="$BASE_URL" PORT="$WEB_TEST_PORT" \
    pnpm exec next start -p "$WEB_TEST_PORT"
) >"$LOG_DIR/web.log" 2>&1 &
PIDS+=("$!")

for _ in $(seq 1 60); do
  if curl -fsS "$API_URL/api/health" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
if ! curl -fsS "$API_URL/api/health" >/dev/null 2>&1; then
  echo "API nepasileido. Žurnalas:" >&2
  tail -50 "$LOG_DIR/api.log" >&2
  exit 1
fi

for _ in $(seq 1 60); do
  if curl -fsS "$BASE_URL" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
if ! curl -fsS "$BASE_URL" >/dev/null 2>&1; then
  echo "Web nepasileido. Žurnalas:" >&2
  tail -50 "$LOG_DIR/web.log" >&2
  exit 1
fi

step "Playwright scenarijai"
E2E_BASE_URL="$BASE_URL" pnpm --filter @sokoladas/e2e e2e

step "Testinių duomenų sutvarkymas"
docker compose exec -T db psql -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" \
  -c "DELETE FROM \"Order\" WHERE email = 'e2e@example.com' OR email LIKE 'e2e-%@example.com';" \
  -c "DELETE FROM \"User\" WHERE email LIKE 'e2e-%@example.com';" \
  -c "DELETE FROM \"Product\" WHERE name LIKE 'E2E %' OR slug LIKE 'e2e-%';" \
  >/dev/null || true

printf '\n\033[1;32m✓ VISA PATIKRA SĖKMINGA\033[0m\n'
printf '  API žurnalas: %s\n' "$LOG_DIR/api.log"
printf '  Web žurnalas: %s\n' "$LOG_DIR/web.log"
