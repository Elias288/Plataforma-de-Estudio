import { prisma } from '@/config/db';
import { AppError } from '@/errors/app.error';
import { Role } from '@/generated/prisma/enums';
import type { CreateSubjectSchema } from './subject.dto';

export class SubjectsService {
  static async create(data: CreateSubjectSchema) {
    try {
      const res = await prisma.subjects.create({
        data: {
          title: data.title,
          courseId: data.courseId,
          tags: data.tags ?? '',
          content: data.content,
        },
      });

      return res;
    } catch (error) {
      console.error(error);
      throw new AppError('Error al crear Tema de curso', 400);
    }
  }

  static async list(userId: string, role: Role) {
    // admin ve todas
    let consulta = {};

    if (role === Role.PROFESOR) {
      consulta = {
        where: {
          course: { professorId: userId },
        },
      };
    }

    if (role === Role.ALUMNO)
      consulta = {
        where: {
          course: {
            students: {
              some: { id: userId },
            },
          },
        },
      };

    return prisma.subjects.findMany(consulta);
  }

  static async getById(subjectId: string, userId: string, role: Role) {
    try {
      const subject = await prisma.subjects.findUnique({
        where: { id: subjectId },
        include: {
          course: {
            include: {
              students: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
              professor: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      });
      if (!subject) throw new AppError('Curso no encontrado', 404);
      console.log(subject);

      if (
        role === Role.ADMIN ||
        subject.course.professorId === userId ||
        subject.course.students.some((s) => s.id === userId)
      )
        return subject;

      throw new AppError('Prohibido', 403);
    } catch (error) {
      console.error(error);
    }
  }
}
