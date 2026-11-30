#!/usr/bin/env bash
# Ejecutar con bash. No usa Prisma CLI (la configuración del proyecto carga dotenv).
set -euo pipefail
cd "$(dirname "$0")/.."
bin=$(pg_config --bindir)
tmp=$(mktemp -d /tmp/order-test.XXXXXXXX)
port=55432
cleanup() {
  if [[ -f "$tmp/data/postmaster.pid" ]]; then
    "$bin/pg_ctl" -D "$tmp/data" -m immediate -w stop
  fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
clean=(env -i PATH="$PATH" HOME="$tmp" LC_ALL=C)
"${clean[@]}" "$bin/initdb" -D "$tmp/data" -U order_test -A trust --no-locale -E UTF8 >/dev/null
"${clean[@]}" "$bin/pg_ctl" -D "$tmp/data" -l "$tmp/server.log" -o "-k $tmp -p $port -c listen_addresses=''" -w start
export LC_ALL=C
for migration in prisma/migrations/*/migration.sql; do
  "${clean[@]}" "$bin/psql" -Xq -v ON_ERROR_STOP=1 -h "$tmp" -p "$port" -U order_test -d postgres -f "$migration"
done
"${clean[@]}" ORDER_TEST_SOCKET="$tmp" node_modules/.bin/tsx --test prisma/order-postgres.integration.ts