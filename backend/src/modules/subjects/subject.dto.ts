import * as z from 'zod';

export const createSubjectSchema = z.object({
  title: z.string().min(3),
  courseId: z.uuid(),
  tags: z.string().optional(),
  content: z.string(),
});

export type CreateSubjectSchema = z.infer<typeof createSubjectSchema>;
export const subjectIdSchema = z.object({
  id: z.uuid(),
});
