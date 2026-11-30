import { PrismaClient } from "@/src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL no está definida");
}

<<<<<<< HEAD
const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
=======
const globalForPrisma = globalThis as typeof globalThis & {
  prismaCache?: { Client: typeof PrismaClient; instance: PrismaClient };
};

const cached = globalForPrisma.prismaCache;

// A regenerated client must not reuse an instance from the previous schema.
export const prisma = cached?.Client === PrismaClient
  ? cached.instance
  : new PrismaClient({
      adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
      log: ["error", "warn"],
    });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaCache = { Client: PrismaClient, instance: prisma };
>>>>>>> origin/23-nov
}
