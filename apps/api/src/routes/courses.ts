import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

const courseSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  price: z.number().min(0).default(0),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('BEGINNER'),
  language: z.string().default('English'),
  categoryId: z.string().optional(),
  thumbnail: z.string().optional(),
});

// Public: list & search courses
router.get('/', async (req, res) => {
  const { search, category, difficulty, minPrice, maxPrice, language, page = '1', limit = '12' } = req.query as Record<string, string>;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = { published: true };
  if (search) where.title = { contains: search, mode: 'insensitive' };
  if (difficulty) where.difficulty = difficulty;
  if (language) where.language = language;
  if (category) where.category = { slug: category };
  if (minPrice || maxPrice) where.price = { gte: minPrice ? Number(minPrice) : 0, lte: maxPrice ? Number(maxPrice) : 999999 };

  const [courses, total] = await Promise.all([
    prisma.course.findMany({
      where,
      skip,
      take: Number(limit),
      include: {
        instructor: { select: { id: true, name: true, avatar: true } },
        category: true,
        _count: { select: { enrollments: true, lessons: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.course.count({ where }),
  ]);

  res.json({ data: courses, total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) });
});

// Public: get single course
router.get('/:id', async (req, res) => {
  const course = await prisma.course.findUnique({
    where: { id: req.params.id },
    include: {
      instructor: { select: { id: true, name: true, avatar: true, bio: true } },
      category: true,
      lessons: { orderBy: { order: 'asc' }, select: { id: true, title: true, duration: true, order: true, isFree: true } },
      reviews: { include: { student: { select: { id: true, name: true, avatar: true } } }, orderBy: { createdAt: 'desc' }, take: 10 },
      _count: { select: { enrollments: true, lessons: true } },
    },
  });
  if (!course) return res.status(404).json({ error: 'Course not found' });
  res.json({ data: course });
});

// Instructor: create course
router.post('/', authenticate, authorize('INSTRUCTOR', 'ADMIN'), validate(courseSchema), async (req: AuthRequest, res) => {
  const course = await prisma.course.create({
    data: { ...req.body, instructorId: req.user!.id },
  });
  res.status(201).json({ data: course });
});

// Instructor: update course
router.put('/:id', authenticate, authorize('INSTRUCTOR', 'ADMIN'), async (req: AuthRequest, res) => {
  const course = await prisma.course.findUnique({ where: { id: req.params.id } });
  if (!course) return res.status(404).json({ error: 'Not found' });
  if (course.instructorId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const updated = await prisma.course.update({ where: { id: req.params.id }, data: req.body });
  res.json({ data: updated });
});

// Instructor: publish/unpublish
router.patch('/:id/publish', authenticate, authorize('INSTRUCTOR', 'ADMIN'), async (req: AuthRequest, res) => {
  const course = await prisma.course.findUnique({ where: { id: req.params.id } });
  if (!course) return res.status(404).json({ error: 'Not found' });
  if (course.instructorId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const updated = await prisma.course.update({ where: { id: req.params.id }, data: { published: !course.published } });
  res.json({ data: updated });
});

// Admin: delete course
router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  await prisma.course.delete({ where: { id: req.params.id } });
  res.json({ message: 'Course deleted' });
});

// Get instructor's own courses
router.get('/instructor/mine', authenticate, authorize('INSTRUCTOR', 'ADMIN'), async (req: AuthRequest, res) => {
  const courses = await prisma.course.findMany({
    where: { instructorId: req.user!.id },
    include: { _count: { select: { enrollments: true, lessons: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ data: courses });
});

export default router;
