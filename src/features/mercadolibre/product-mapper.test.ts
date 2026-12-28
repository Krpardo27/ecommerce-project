import assert from "node:assert/strict";
import test from "node:test";
import { mapActiveMercadoLibreItem } from "./product-mapper";

const item = {
  id: "MLC123456",
  title: "Tarjeta gráfica",
  status: "active",
  price: 249990,
  currency_id: "CLP",
  permalink: "https://articulo.mercadolibre.cl/MLC-123456",
  thumbnail: "http://http2.mlstatic.com/product.jpg",
};

test("normaliza las imágenes a HTTPS y limita el enlace al sitio chileno", () => {
  assert.deepEqual(mapActiveMercadoLibreItem(item), {
    id: item.id,
    title: item.title,
    price: item.price,
    currencyId: item.currency_id,
    imageUrl: "https://http2.mlstatic.com/product.jpg",
    permalink: item.permalink,
  });
});

test("omite publicaciones inactivas y enlaces externos", () => {
  assert.equal(
    mapActiveMercadoLibreItem({ ...item, status: "paused" }),
    null,
  );
  assert.equal(
    mapActiveMercadoLibreItem({
      ...item,
      permalink: "https://example.org/product",
    }),
    null,
  );
});

test("no acepta imágenes fuera del CDN y conserva la publicación sin imagen", () => {
  const product = mapActiveMercadoLibreItem({
    ...item,
    thumbnail: "https://images.example.org/product.jpg",
  });
  assert.equal(product?.imageUrl, null);
});
