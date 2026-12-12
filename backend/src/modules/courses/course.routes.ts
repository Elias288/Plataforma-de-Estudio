import { Router } from 'express';
import { authenticate } from '@/middlewares/auth.middleware';
import { authorizeRole } from '@/middlewares/role.middleware';
import { Role } from '@/generated/prisma/client';
import { CourseController } from './course.controller';
import { validateParams } from '@/middlewares/params.middleware';
import { courseIdSchema } from './course.dto';
import taskRouter from '@/modules/tasks/task.routes';
import submissionRouter from '@/modules/sumissions/submission.routes';
import { subjectRouter } from '@/modules/subjects/subject.routes';

const router = Router();

router.get('/', authenticate, CourseController.list);

router.put(
  '/:id/addStudents',
  authenticate,
  authorizeRole([Role.ADMIN, Role.PROFESOR]),
  validateParams(courseIdSchema),
  CourseController.addStudent,
);

router.put(
  '/:id/removeStudents',
  authenticate,
  authorizeRole([Role.ADMIN, Role.PROFESOR]),
  validateParams(courseIdSchema),
  CourseController.removeStudents,
);

router.get(
  '/:id',
  authenticate,
  validateParams(courseIdSchema),
  CourseController.getById,
);

router.post(
  '/',
  authenticate,
  authorizeRole([Role.ADMIN, Role.PROFESOR]),
  CourseController.create,
);

router.use('/:id/tasks', taskRouter);
router.use('/:id/submissions', submissionRouter);
router.use('/:id/subjects', subjectRouter);

export default router;
