#!/usr/bin/env bash
# Ejecutar con bash; no carga .env ni usa Prisma CLI.
set -euo pipefail
cd "$(dirname "$0")/.."
bin=$(pg_config --bindir)
tmp=$(mktemp -d /tmp/listing-test.XXXXXXXX)
clean=(env -i PATH="$PATH" HOME="$tmp" LC_ALL=C)
cleanup() {
  if [[ -f "$tmp/data/postmaster.pid" ]]; then
    "${clean[@]}" "$bin/pg_ctl" -D "$tmp/data" -m immediate -w stop
  fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
"${clean[@]}" "$bin/initdb" -D "$tmp/data" -U listing_test -A trust --no-locale -E UTF8 >/dev/null
"${clean[@]}" "$bin/pg_ctl" -D "$tmp/data" -l "$tmp/server.log" -o "-k $tmp -p 55432 -c listen_addresses=''" -w start
for migration in prisma/migrations/*/migration.sql; do
  "${clean[@]}" "$bin/psql" -Xq -v ON_ERROR_STOP=1 -h "$tmp" -p 55432 -U listing_test -d postgres -f "$migration"
done
"${clean[@]}" LISTING_TEST_SOCKET="$tmp" node_modules/.bin/tsx --test prisma/listing-postgres.integration.ts