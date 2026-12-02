import { PrismaClient } from "@/src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { categories } from "./data/categories";
import { products } from "./data/products";
import { seedCatalog } from "./catalog";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString?.trim()) throw new Error("Falta DATABASE_URL");
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  try {
    await seedCatalog(prisma, { categories, products });
    console.log("Catálogo sincronizado.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(
    "No se pudo sincronizar el catálogo:",
    error instanceof Error ? error.name : "Error",
  );
  process.exitCode = 1;
});
