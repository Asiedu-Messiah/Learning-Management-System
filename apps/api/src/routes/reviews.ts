import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5),
});

router.post('/:courseId', authenticate, validate(reviewSchema), async (req: AuthRequest, res) => {
  const { courseId } = req.params;
  const studentId = req.user!.id;

  const enrollment = await prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId, courseId } } });
  if (!enrollment) return res.status(403).json({ error: 'Must be enrolled to review' });

  const review = await prisma.review.upsert({
    where: { studentId_courseId: { studentId, courseId } },
    create: { studentId, courseId, ...req.body },
    update: req.body,
    include: { student: { select: { id: true, name: true, avatar: true } } },
  });
  res.json({ data: review });
});

router.get('/:courseId', async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { courseId: req.params.courseId },
    include: { student: { select: { id: true, name: true, avatar: true } } },
    orderBy: { createdAt: 'desc' },
  });
  const avg = reviews.length ? reviews.reduce((s: number, r: { rating: number }) => s + r.rating, 0) / reviews.length : 0;
  res.json({ data: reviews, avgRating: Math.round(avg * 10) / 10 });
});

router.delete('/:courseId', authenticate, async (req: AuthRequest, res) => {
  await prisma.review.delete({ where: { studentId_courseId: { studentId: req.user!.id, courseId: req.params.courseId } } });
  res.json({ message: 'Review deleted' });
});

export default router;
