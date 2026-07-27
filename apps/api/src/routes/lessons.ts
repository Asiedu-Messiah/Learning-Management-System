import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router({ mergeParams: true });

const lessonSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  videoUrl: z.string().url().optional(),
  pdfUrl: z.string().url().optional(),
  duration: z.number().min(0).default(0),
  order: z.number().int().min(0),
  isFree: z.boolean().default(false),
});

// Get lessons for a course (authenticated students see all, others see free only)
router.get('/', authenticate, async (req: AuthRequest, res) => {
  const { courseId } = req.params;
  const enrollment = req.user
    ? await prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId: req.user.id, courseId } } })
    : null;

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  const isOwner = course?.instructorId === req.user?.id || req.user?.role === 'ADMIN';

  const lessons = await prisma.lesson.findMany({
    where: { courseId, ...(!enrollment && !isOwner ? { isFree: true } : {}) },
    orderBy: { order: 'asc' },
  });
  res.json({ data: lessons });
});

// Create lesson
router.post('/', authenticate, authorize('INSTRUCTOR', 'ADMIN'), validate(lessonSchema), async (req: AuthRequest, res) => {
  const { courseId } = req.params;
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return res.status(404).json({ error: 'Course not found' });
  if (course.instructorId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const lesson = await prisma.lesson.create({ data: { ...req.body, courseId } });
  res.status(201).json({ data: lesson });
});

// Update lesson
router.put('/:lessonId', authenticate, authorize('INSTRUCTOR', 'ADMIN'), async (req: AuthRequest, res) => {
  const lesson = await prisma.lesson.findUnique({ where: { id: req.params.lessonId }, include: { course: true } });
  if (!lesson) return res.status(404).json({ error: 'Not found' });
  if (lesson.course.instructorId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const updated = await prisma.lesson.update({ where: { id: req.params.lessonId }, data: req.body });
  res.json({ data: updated });
});

// Delete lesson
router.delete('/:lessonId', authenticate, authorize('INSTRUCTOR', 'ADMIN'), async (req: AuthRequest, res) => {
  const lesson = await prisma.lesson.findUnique({ where: { id: req.params.lessonId }, include: { course: true } });
  if (!lesson) return res.status(404).json({ error: 'Not found' });
  if (lesson.course.instructorId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  await prisma.lesson.delete({ where: { id: req.params.lessonId } });
  res.json({ message: 'Lesson deleted' });
});

export default router;
