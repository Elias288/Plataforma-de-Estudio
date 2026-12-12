import type { Request, Response } from 'express';
import { createSubjectSchema } from './subject.dto';
import { SubjectsService } from './subject.service';
import { AppError } from '@/errors/app.error';

export class SubjectsController {
  static async create(this: void, req: Request, res: Response) {
    const parsed = createSubjectSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json(parsed.error);

    const subject = await SubjectsService.create({
      title: parsed.data.title,
      courseId: parsed.data.courseId,
      tags: parsed.data.tags,
      content: parsed.data.content,
    });

    res.status(201).json({ message: 'Tarea creada', subject });
  }

  static async list(this: void, req: Request, res: Response) {
    const user = req.user!;
    const subjects = await SubjectsService.list(user.id, user.role);
    res.json(subjects);
  }

  static async getById(this: void, req: Request, res: Response) {
    const { id } = req.params;
    const user = req.user!;

    if (Array.isArray(id))
      return new AppError('Error con el parámetro ingresado', 400);

    res.json(await SubjectsService.getById(id, user.id, user.role));
  }
}
