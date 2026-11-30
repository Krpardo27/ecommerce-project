import assert from "node:assert/strict";
import test from "node:test";
import { Prisma } from "@/src/generated/prisma/client";
import { runProductMutation } from "./product-mutation";

function failedWrite(code: string) {
  return () =>
    Promise.reject(
      new Prisma.PrismaClientKnownRequestError("database detail", {
        code,
        clientVersion: "test",
      }),
    );
}

test("eliminar no confunde valoraciones o colecciones con pedidos", async () => {
  assert.deepEqual(await runProductMutation("delete", failedWrite("P2003")), {
    error:
      "No se puede eliminar un producto con valoraciones o incluido en una colección.",
  });
  assert.deepEqual(await runProductMutation("delete", failedWrite("P2025")), {
    error: "El producto ya no existe.",
  });
});

test("guardar distingue una categoría eliminada de una URL duplicada", async () => {
  assert.deepEqual(await runProductMutation("update", failedWrite("P2003")), {
    error: "La categoría seleccionada ya no existe.",
  });
  assert.deepEqual(await runProductMutation("create", failedWrite("P2002")), {
    error: "Ya existe un producto con esa URL. Usa un nombre distinto.",
  });
});
