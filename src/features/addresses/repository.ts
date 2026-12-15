import { prisma } from "@/src/lib/prisma";
import type { Prisma, ShippingAddress } from "@/src/generated/prisma/client";
import type { AddressInput, SavedAddress } from "./schema";

export function serializeAddress(address: ShippingAddress): SavedAddress {
  const { id, alias, receiverName, receiverLastName, phone, street, number, region, commune, city, country, apartment, postalCode, references, isDefault, createdAt, updatedAt } = address;
  return {
    id, alias, receiverName, receiverLastName, phone, street, number, region, commune, city, country, isDefault,
    apartment: apartment ?? undefined, postalCode: postalCode ?? undefined, references: references ?? undefined,
    coordinates: address.latitude !== null && address.longitude !== null
      ? { latitude: address.latitude, longitude: address.longitude }
      : undefined,
    createdAt: createdAt.toISOString(), updatedAt: updatedAt.toISOString(),
  };
}

export async function listAddresses(userId: string) {
  const addresses = await prisma.shippingAddress.findMany({
    where: { userId }, orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }, { id: "asc" }],
  });
  return addresses.map(serializeAddress);
}

export function findOwnedAddress(db: Pick<Prisma.TransactionClient, "shippingAddress">, userId: string, id: string) {
  return db.shippingAddress.findFirst({ where: { userId, id } });
}

type Mutation =
  | { kind: "create"; address: AddressInput }
  | { kind: "edit"; id: string; address: AddressInput }
  | { kind: "default" | "delete"; id: string };

function fields({ isDefault, coordinates, apartment, postalCode, references, ...fields }: AddressInput) {
  return {
    ...fields, apartment: apartment || null, postalCode: postalCode || null, references: references || null,
    latitude: coordinates?.latitude ?? null, longitude: coordinates?.longitude ?? null,
    isDefault,
  };
}

export async function mutateAddress(userId: string, mutation: Mutation) {
  return prisma.$transaction(async (tx) => {
    // Serialize changes to the address book even when the user has no addresses yet.
    const owner = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "user" WHERE id = ${userId} FOR NO KEY UPDATE`;
    if (!owner.length) return null;

    const model = tx.shippingAddress;
    const clearDefault = () => model.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    if (mutation.kind === "create") {
      const data = fields(mutation.address);
      const isDefault = data.isDefault || !(await model.count({ where: { userId } }));
      if (isDefault) await clearDefault();
      return serializeAddress(await model.create({ data: { ...data, userId, isDefault } }));
    }

    const address = await findOwnedAddress(tx, userId, mutation.id);
    if (!address) return null;
    const where = { id: address.id, userId };
    if (mutation.kind === "delete") {
      await model.delete({ where });
      if (address.isDefault) {
        const next = await model.findFirst({ where: { userId }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] });
        if (next) await model.update({ where: { id: next.id, userId }, data: { isDefault: true } });
      }
      return serializeAddress(address);
    }

    const data = mutation.kind === "edit" ? fields(mutation.address) : { isDefault: true };
    if (data.isDefault && !address.isDefault) await clearDefault();
    return serializeAddress(await model.update({ where, data: { ...data, isDefault: address.isDefault || data.isDefault === true } }));
  }, { isolationLevel: "ReadCommitted" });
}
