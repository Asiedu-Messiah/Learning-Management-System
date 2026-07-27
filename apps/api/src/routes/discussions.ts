import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router({ mergeParams: true });

const discussionSchema = z.object({ title: z.string().min(3), body: z.string().min(5) });
const replySchema = z.object({ body: z.string().min(2) });

router.get('/', authenticate, async (req, res) => {
  const discussions = await prisma.discussion.findMany({
    where: { courseId: req.params.courseId },
    include: {
      user: { select: { id: true, name: true, avatar: true, role: true } },
      _count: { select: { replies: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ data: discussions });
});

router.post('/', authenticate, validate(discussionSchema), async (req: AuthRequest, res) => {
  const discussion = await prisma.discussion.create({
    data: { ...req.body, userId: req.user!.id, courseId: req.params.courseId },
    include: { user: { select: { id: true, name: true, avatar: true } } },
  });
  res.status(201).json({ data: discussion });
});

router.get('/:discussionId/replies', authenticate, async (req, res) => {
  const replies = await prisma.reply.findMany({
    where: { discussionId: req.params.discussionId },
    include: { user: { select: { id: true, name: true, avatar: true, role: true } } },
    orderBy: { createdAt: 'asc' },
  });
  res.json({ data: replies });
});

router.post('/:discussionId/replies', authenticate, validate(replySchema), async (req: AuthRequest, res) => {
  const reply = await prisma.reply.create({
    data: { body: req.body.body, userId: req.user!.id, discussionId: req.params.discussionId },
    include: { user: { select: { id: true, name: true, avatar: true } } },
  });
  res.status(201).json({ data: reply });
});

router.delete('/:discussionId', authenticate, async (req: AuthRequest, res) => {
  const discussion = await prisma.discussion.findUnique({ where: { id: req.params.discussionId } });
  if (!discussion) return res.status(404).json({ error: 'Not found' });
  if (discussion.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  await prisma.discussion.delete({ where: { id: req.params.discussionId } });
  res.json({ message: 'Deleted' });
});

export default router;
