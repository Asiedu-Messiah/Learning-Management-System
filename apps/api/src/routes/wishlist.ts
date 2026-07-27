import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/:courseId', authenticate, async (req: AuthRequest, res) => {
  const { courseId } = req.params;
  const studentId = req.user!.id;

  const existing = await prisma.wishlist.findUnique({ where: { studentId_courseId: { studentId, courseId } } });
  if (existing) {
    await prisma.wishlist.delete({ where: { studentId_courseId: { studentId, courseId } } });
    return res.json({ data: null, message: 'Removed from wishlist' });
  }

  const item = await prisma.wishlist.create({
    data: { studentId, courseId },
    include: { course: { select: { id: true, title: true, thumbnail: true, price: true } } },
  });
  res.status(201).json({ data: item });
});

router.get('/', authenticate, async (req: AuthRequest, res) => {
  const items = await prisma.wishlist.findMany({
    where: { studentId: req.user!.id },
    include: {
      course: {
        include: {
          instructor: { select: { id: true, name: true } },
          _count: { select: { enrollments: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ data: items });
});

export default router;
