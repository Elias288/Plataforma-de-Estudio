import { Prisma, PrismaClient } from '@/generated/prisma/client';
import { DefaultArgs } from '@prisma/client/runtime/client';
import bcrypt from 'bcrypt';

export async function createUser(
  prisma: PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
  role: 'ADMIN' | 'PROFESOR' | 'ALUMNO',
  email: string,
) {
  return prisma.user.create({
    data: {
      email,
      name: email.split('@')[0],
      password: await bcrypt.hash('hashed', 10),
      role,
    },
  });
}
