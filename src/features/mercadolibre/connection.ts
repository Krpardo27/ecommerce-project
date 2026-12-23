import type { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import {
  decryptToken,
  encryptToken,
  getMercadoLibreConfigStatus,
  hasReadOnlyScope,
  MercadoLibreIntegrationError,
  refreshAccessToken,
  type MercadoLibreTokens,
} from "./oauth";

const connectionId = "primary";
const refreshLockId = 19788;
const refreshBeforeExpiryMs = 5 * 60 * 1000;

function configuredApi() {
  const status = getMercadoLibreConfigStatus();
  if (!status.ready)
    throw new MercadoLibreIntegrationError("configuration_missing");
  return status.config;
}

async function lockConnection(tx: Prisma.TransactionClient) {
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(${refreshLockId}, 1)`;
}

export async function saveMercadoLibreConnection(tokens: MercadoLibreTokens) {
  if (!hasReadOnlyScope(tokens.scope))
    throw new MercadoLibreIntegrationError("read_only_permission_required");

  await prisma.$transaction(async (tx) => {
    await lockConnection(tx);
    await tx.mercadoLibreConnection.upsert({
      where: { id: connectionId },
      create: {
        id: connectionId,
        sellerId: tokens.sellerId,
        accessTokenEncrypted: encryptToken(tokens.accessToken),
        refreshTokenEncrypted: encryptToken(tokens.refreshToken),
        expiresAt: tokens.expiresAt,
        scope: tokens.scope,
      },
      update: {
        sellerId: tokens.sellerId,
        accessTokenEncrypted: encryptToken(tokens.accessToken),
        refreshTokenEncrypted: encryptToken(tokens.refreshToken),
        expiresAt: tokens.expiresAt,
        scope: tokens.scope,
      },
    });
  });
}

export async function getMercadoLibreConnectionSummary() {
  return prisma.mercadoLibreConnection.findUnique({
    where: { id: connectionId },
    select: {
      sellerId: true,
      scope: true,
      expiresAt: true,
      updatedAt: true,
    },
  });
}

export async function getMercadoLibreAccessContext() {
  const currentConnection = await prisma.mercadoLibreConnection.findUnique({
    where: { id: connectionId },
  });
  if (!currentConnection) return null;

  if (currentConnection.expiresAt.getTime() > Date.now() + refreshBeforeExpiryMs)
    return {
      sellerId: currentConnection.sellerId,
      accessToken: decryptToken(currentConnection.accessTokenEncrypted),
    };

  return prisma.$transaction(
    async (tx) => {
      await lockConnection(tx);
      const connection = await tx.mercadoLibreConnection.findUnique({
        where: { id: connectionId },
      });
      if (!connection) return null;

      const accessToken = decryptToken(connection.accessTokenEncrypted);
      if (connection.expiresAt.getTime() > Date.now() + refreshBeforeExpiryMs)
        return { sellerId: connection.sellerId, accessToken };

      const refreshToken = decryptToken(connection.refreshTokenEncrypted);
      let tokens: MercadoLibreTokens;
      try {
        tokens = await refreshAccessToken(configuredApi(), refreshToken);
      } catch (error) {
        if (
          error instanceof MercadoLibreIntegrationError &&
          (error.providerCode === "invalid_grant" ||
            error.code === "read_only_permission_required")
        ) {
          await tx.mercadoLibreConnection.delete({
            where: { id: connectionId },
          });
          return null;
        }
        throw error;
      }

      if (tokens.sellerId !== connection.sellerId) {
        await tx.mercadoLibreConnection.delete({
          where: { id: connectionId },
        });
        return null;
      }

      await tx.mercadoLibreConnection.update({
        where: { id: connectionId },
        data: {
          accessTokenEncrypted: encryptToken(tokens.accessToken),
          refreshTokenEncrypted: encryptToken(tokens.refreshToken),
          expiresAt: tokens.expiresAt,
          scope: tokens.scope,
        },
      });

      return { sellerId: connection.sellerId, accessToken: tokens.accessToken };
    },
    { maxWait: 5000, timeout: 12000 },
  );
}
