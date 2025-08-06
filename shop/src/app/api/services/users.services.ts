import CACHE_KEYS from '@/app/api/cache/CACHE_KEYS';
import redis from '@/app/api/helpers/redis';
import { validEmail } from '@/helpers/validate';
import prisma from '@/prisma';
import type { users } from '@prisma/client';

export async function getUserByEmail(email: string): Promise<users | null> {
  if (!validEmail(email)) {
    throw Error('Email is not valid');
  }
  const user = await redis.cached<users>(CACHE_KEYS.USER_EMAIL(email), async () => prisma.users.findUnique({
    where: { email }
  }));

  if (!user) return null;
  return user;
}
