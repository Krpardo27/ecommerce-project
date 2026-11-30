#!/usr/bin/env bash
# Linux, usuario sin privilegios; requiere dependencias instaladas, binarios de
# PostgreSQL, rsync, openssl y Python 3.10+. No instala paquetes ni ejecuta seed.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
tmp=$(mktemp -d /tmp/auth-test.XXXXXXXX)
bin=$(pg_config --bindir)
clean=(env -i PATH="$PATH" HOME="$tmp" LC_ALL=C.UTF-8 NEXT_TELEMETRY_DISABLED=1)
cleanup() {
  if [[ -f "$tmp/data/postmaster.pid" ]]; then
    "${clean[@]}" "$bin/pg_ctl" -D "$tmp/data" -m immediate -w stop >/dev/null
  fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
mkdir "$tmp/app"
rsync -a --safe-links --exclude='.env*' --exclude='.cache' --exclude='src/generated' \
  actions app src public prisma node_modules package{,-lock}.json tsconfig.json \
  next.config.ts postcss.config.mjs prisma.config.ts "$tmp/app/"
cd "$tmp/app"
"${clean[@]}" "$bin/initdb" -D "$tmp/data" -U auth_test -A trust --no-locale -E UTF8 >/dev/null
"${clean[@]}" "$bin/pg_ctl" -D "$tmp/data" -l "$tmp/pg.log" -o "-k $tmp -p 55432 -c listen_addresses=''" -w start >/dev/null
for migration in prisma/migrations/*/migration.sql; do
  "${clean[@]}" "$bin/psql" -Xq -v ON_ERROR_STOP=1 -h "$tmp" -p 55432 -U auth_test -d postgres -f "$migration" >/dev/null
done
"${clean[@]}" openssl req -x509 -nodes -newkey rsa:2048 -days 1 -subj '/CN=localhost' \
  -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1' -keyout "$tmp/key" -out "$tmp/cert" >/dev/null 2>&1
"${clean[@]}" DATABASE_URL="postgresql://auth_test@localhost:55432/postgres?host=$tmp" python3 -I prisma/auth-local.py