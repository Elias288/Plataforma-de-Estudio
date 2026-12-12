import { Role } from '@/generated/prisma/client';
import { prisma } from '@/config/db';
import { AppError } from '@/errors/app.error';
import { CreateSubmissionDto, SubmitGradeDto } from './submission.dto';

export class SubmissionService {
  /**
   * Para crear una entrega se tiene que validar que el estudiante que la cree
   * está registrado en el curso de la tarea.
   */
  static async submit(
    taskId: string,
    userId: string,
    data: CreateSubmissionDto,
  ) {
    try {
      const task = await prisma.task.findUnique({
        where: { id: taskId },
        include: {
          course: {
            include: {
              courseStudents: {
                select: {
                  id: true,
                  studentId: true,
                },
              },
            },
          },
        },
      });
      if (!task) throw new AppError('Tarea no encontrada', 404);

      const studentCourse = task.course.courseStudents.find(
        (s) => s.studentId === userId,
      );
      if (!studentCourse)
        throw new AppError('Alumno no inscrito al curso', 403);

      return await prisma.submission.create({
        data: {
          ...data,
          taskId,
          studentId: studentCourse.id,
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;

      /* Si el error que aparece es de prisma y es el P2002 significa que el
      alumno ya realizó una entrega */
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new AppError(
          'El alumno ya realizó una entrega para esta tarea',
          409,
        );
      }

      console.error(error);
      throw new AppError('Error al entregar la tarea', 500);
    }
  }

  static async listByCourse(userId: string, role: Role, courseId: string) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        tasks: {
          include: {
            submissions: true,
          },
        },
      },
    });
    if (!course) throw new AppError('No se encontró el curso', 404);

    if (role === Role.ALUMNO) {
      return course.tasks.map((t) =>
        t.submissions.find((s) => s.studentId === userId),
      );
    }

    if (role === Role.ADMIN || course.professorId === userId) {
      return course.tasks.flatMap((t) => t.submissions);
    }

    throw new AppError('Prohibido', 403);
  }

  static async listByTask(taskId: string, userId: string, role: Role) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        course: true,
        submissions: true,
      },
    });

    if (!task) throw new AppError('Tarea no encontrada', 404);

    if (task.submissions.some((s) => s.studentId === userId))
      return prisma.submission.findMany({
        where: { taskId, studentId: userId },
        include: {
          student: {
            select: {
              student: {
                select: {
                  id: true,
                  email: true,
                },
              },
            },
          },
        },
      });

    if (role === Role.ADMIN || task.course.professorId === userId)
      return prisma.submission.findMany({
        where: { taskId },
        include: {
          student: {
            select: {
              student: {
                select: {
                  id: true,
                  email: true,
                },
              },
            },
          },
        },
      });

    throw new AppError('Prohibido', 403);
  }

  static async grade(
    submissionId: string,
    userId: string,
    data: SubmitGradeDto,
  ) {
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        task: {
          include: {
            course: true,
          },
        },
      },
    });

    if (!submission) throw new AppError('Entrega no encontrada', 404);
    if (submission.task.course.professorId !== userId)
      throw new AppError('Prohibido', 403);

    return prisma.submission.update({
      where: { id: submissionId },
      data: {
        grade: data.grade,
        feedback: data.feedback,
      },
    });
  }
}
