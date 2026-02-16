import { PrismaClient } from '@prisma/client';

/*
 * Singleton Prisma client to ensure that only a single instance is
 * created in the serverless environment.  In development the client is
 * attached to the global object so that hot reloading does not spawn
 * additional database connections.  Prisma uses a process per
 * connection, so unnecessary connections can exhaust resources on
 * serverless platforms【232779469987184†L45-L60】.
 */

const globalForPrisma = global as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn'] : ['warn'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
