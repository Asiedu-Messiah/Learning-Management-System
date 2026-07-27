import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

const progressSchema = z.object({
  lessonId: z.string(),
  courseId: z.string(),
  completed: z.boolean().optional(),
  watchedSeconds: z.number().min(0).optional(),
});

// Upsert progress
router.post('/', authenticate, validate(progressSchema), async (req: AuthRequest, res) => {
  const { lessonId, courseId, completed, watchedSeconds } = req.body;
  const studentId = req.user!.id;

  const progress = await prisma.progress.upsert({
    where: { studentId_lessonId: { studentId, lessonId } },
    create: { studentId, lessonId, courseId, completed: completed ?? false, watchedSeconds: watchedSeconds ?? 0 },
    update: { completed: completed ?? undefined, watchedSeconds: watchedSeconds ?? undefined, lastWatched: new Date() },
  });
  res.json({ data: progress });
});

// Get progress for a course
router.get('/course/:courseId', authenticate, async (req: AuthRequest, res) => {
  const progress = await prisma.progress.findMany({
    where: { studentId: req.user!.id, courseId: req.params.courseId },
  });

  const totalLessons = await prisma.lesson.count({ where: { courseId: req.params.courseId } });
  const completedLessons = progress.filter((p: { completed: boolean }) => p.completed).length;
  const percentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  res.json({ data: { progress, completedLessons, totalLessons, percentage } });
});

export default router;
