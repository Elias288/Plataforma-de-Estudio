import { PrismaPg } from '@prisma/adapter-pg';
import { Gender, PrismaClient, Role } from '@/generated/prisma/client';
import bcrypt from 'bcrypt';
import 'dotenv/config';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prismaDB = new PrismaClient({
  adapter,
});

async function main() {
  console.log('🌱 Cargando base de datos...');

  const password = await bcrypt.hash('123456', 10);

  await prismaDB.user.upsert({
    where: { email: 'admin@instituto.com' },
    update: {},
    create: {
      email: 'admin@instituto.com',
      password,
      name: 'admin',
      role: Role.ADMIN,
    },
  });

  const profesor = await prismaDB.user.upsert({
    where: { email: 'profesor@instituto.com' },
    update: {},
    create: {
      email: 'profesor@instituto.com',
      password,
      name: 'profesor',
      role: Role.PROFESOR,
    },
  });

  const profesor2 = await prismaDB.user.upsert({
    where: { email: 'profesor2@instituto.com' },
    update: {},
    create: {
      email: 'profesor2@instituto.com',
      password,
      name: 'profesor2',
      role: Role.PROFESOR,
    },
  });

  const alumno = await prismaDB.user.upsert({
    where: { email: 'alumno@instituto.com' },
    update: {},
    create: {
      email: 'alumno@instituto.com',
      name: 'alumno',
      password,
      role: Role.ALUMNO,
    },
  });

  const alumno2 = await prismaDB.user.upsert({
    where: { email: 'alumno2@instituto.com' },
    update: {},
    create: {
      email: 'alumno2@instituto.com',
      name: 'alumno2',
      password,
      role: Role.ALUMNO,
    },
  });

  const curso = await prismaDB.course.upsert({
    where: { name: 'Backend I' },
    update: {},
    create: {
      name: 'Backend I',
      description: 'Curso inicial de backend con Node.js',
      professorId: profesor.id,
      students: {
        connect: [{ id: alumno.id }],
      },
    },
  });

  const curso2 = await prismaDB.course.upsert({
    where: { name: 'Backend II' },
    update: {},
    create: {
      name: 'Backend II',
      description: 'Curso de backend con Node.js',
      professorId: profesor2.id,
      students: {
        connect: [{ id: alumno.id }],
      },
    },
  });

  const alumnoCurso1 = await prismaDB.courseStudent.upsert({
    where: {
      courseId_studentId: {
        courseId: curso.id,
        studentId: alumno.id,
      },
    },
    update: {},
    create: {
      courseId: curso.id,
      studentId: alumno.id,
    },
  });

  const alumnoCurso2 = await prismaDB.courseStudent.upsert({
    where: {
      courseId_studentId: {
        courseId: curso.id,
        studentId: alumno2.id,
      },
    },
    update: {},
    create: {
      courseId: curso.id,
      studentId: alumno2.id,
    },
  });

  const tarea1 = await prismaDB.task.create({
    data: {
      title: 'Tarea 1',
      description: 'Descripción de la tarea 1',
      courseId: curso.id,
    },
  });

  await prismaDB.task.create({
    data: {
      title: 'Tarea 2',
      description: 'Descripción de la tarea 2',
      courseId: curso.id,
      dueDate: new Date(),
    },
  });

  /* Tarea no corregida */
  await prismaDB.submission.upsert({
    where: {
      taskId_studentId: {
        taskId: tarea1.id,
        studentId: alumnoCurso1.id,
      },
    },
    update: {},
    create: {
      repoUrl: 'url de repo',
      description: 'Entrega de la tarea 1',
      studentId: alumnoCurso1.id,
      taskId: tarea1.id,
    },
  });

  /* Tarea corregida */
  await prismaDB.submission.upsert({
    where: {
      taskId_studentId: {
        taskId: tarea1.id,
        studentId: alumnoCurso2.id,
      },
    },
    update: {},
    create: {
      repoUrl: 'url de repo',
      description: 'Entrega de la tarea 1',
      studentId: alumnoCurso2.id,
      taskId: tarea1.id,
      feedback: 'Entrega corregida',
      grade: 5,
    },
  });
  console.log('✅ Carga de la base de datos completa');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prismaDB.$disconnect);
