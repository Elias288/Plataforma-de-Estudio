import { Router } from 'express';
import { SubjectsController } from './subject.controller';
import { authenticate } from '@/middlewares/auth.middleware';
import { validateParams } from '@/middlewares/params.middleware';
import { subjectIdSchema } from './subject.dto';

export const subjectRouter = Router();

subjectRouter.get(
  '/:id',
  authenticate,
  validateParams(subjectIdSchema),
  SubjectsController.getById,
);
subjectRouter.get('/', authenticate, SubjectsController.list);

subjectRouter.post('/', authenticate, SubjectsController.create);
