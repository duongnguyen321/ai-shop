import { PrismaClient } from '@prisma/client';

const prisma = ((): PrismaClient => {
  if (global.prismaClient) return global.prismaClient;
  const prismaClient = new PrismaClient();
  global.prismaClient = prismaClient;
  return prismaClient;
})();

export default prisma;
