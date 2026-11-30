#!/usr/bin/env bash
# Ejecutar con bash desde cualquier directorio. Nunca usar el clúster del entorno.
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$PWD/node_modules/.bin:$PATH"
bin=$(pg_config --bindir)
tmp=$(mktemp -d /tmp/catalog-test.XXXXXXXX)
cleanup() {
  if [[ -f "$tmp/data/postmaster.pid" ]]; then "$bin/pg_ctl" -D "$tmp/data" -m immediate -w stop; fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
"$bin/initdb" -D "$tmp/data" -U catalog_test -A trust --no-locale -E UTF8 >/dev/null
"$bin/pg_ctl" -D "$tmp/data" -l "$tmp/server.log" -o "-k $tmp -p 55432 -c listen_addresses=''" -w start
export DATABASE_URL="postgresql://catalog_test@localhost:55432/postgres?host=$tmp"
sql() { "$bin/psql" -X -v ON_ERROR_STOP=1 -h "$tmp" -p 55432 -U catalog_test -d postgres "$@"; }
prisma=node_modules/.bin/prisma
"$prisma" migrate deploy
"$prisma" db seed
snapshot() { sql -Atc 'SELECT slug,id FROM "Category" ORDER BY slug; SELECT slug,id FROM "Product" ORDER BY slug'; }
sql <<'SQL'
INSERT INTO "Category" (name, slug) VALUES ('Extra', 'extra');
INSERT INTO "Product" (name, slug, description, image, price, "categoryId")
SELECT 'Extra','extra','Extra','/extra',1,id FROM "Category" WHERE slug='extra';
INSERT INTO "Rating" (value,"productId") SELECT 5,id FROM "Product" WHERE slug='the-north-coat';
INSERT INTO "Order" (id,email,phone,"receiverName","receiverLastName",rut,region,commune,street,number,subtotal,total,"updatedAt")
VALUES ('test','','','','','','','','','',10,10,now());
INSERT INTO "OrderProduct" (id,"orderId","productId",name,image,price,quantity)
SELECT 'line','test',id,'Snapshot','/snapshot',10,1 FROM "Product" WHERE slug='the-north-coat';
UPDATE "Product" SET name='Anterior',"discountPrice"=1,stock=7 WHERE slug='the-north-coat';
SQL
before=$(snapshot)
"$prisma" db seed
[[ $(snapshot) == "$before" ]]
[[ $(sql -Atc "SELECT stock FROM \"Product\" WHERE slug='the-north-coat'") == 7 ]]
[[ $(sql -Atc "SELECT count(*) FROM \"Product\" p JOIN \"Rating\" r ON r.\"productId\"=p.id JOIN \"OrderProduct\" l ON l.\"productId\"=p.id WHERE p.slug='the-north-coat' AND p.name='The North Coat' AND p.\"discountPrice\" IS NULL AND l.name='Snapshot'") == 1 ]]
# Rechazo en el último producto: también debe deshacerse la actualización de la categoría.
sql <<'SQL'
UPDATE "Category" SET name='Antes' WHERE slug='hogar';
ALTER TABLE "Product" ADD CHECK (slug <> 'small-bookshelf') NOT VALID;
SQL
if "$prisma" db seed; then echo 'Se esperaba un fallo del seed' >&2; exit 1; fi
[[ $(sql -Atc "SELECT name FROM \"Category\" WHERE slug='hogar'") == Antes ]]
echo 'OK: IDs, datos externos, relaciones, actualización y rollback.'