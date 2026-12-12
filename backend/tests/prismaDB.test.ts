import { env } from '../src/config/env';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

console.log('databaseURL: ', env.DATABASE_URL);

const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
});

export const prismaDB = new PrismaClient({
  adapter,
});
