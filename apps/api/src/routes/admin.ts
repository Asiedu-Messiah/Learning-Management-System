import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = Router();

// Admin: get all users
router.get('/users', authenticate, authorize('ADMIN'), async (req, res) => {
  const { page = '1', limit = '20', role } = req.query as Record<string, string>;
  const skip = (Number(page) - 1) * Number(limit);
  const where = role ? { role: role as any } : {};
  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, skip, take: Number(limit), select: { id: true, name: true, email: true, role: true, emailVerified: true, createdAt: true }, orderBy: { createdAt: 'desc' } }),
    prisma.user.count({ where }),
  ]);
  res.json({ data: users, total });
});

// Admin: update user role
router.patch('/users/:id/role', authenticate, authorize('ADMIN'), async (req, res) => {
  const { role } = req.body;
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { role }, select: { id: true, name: true, email: true, role: true } });
  res.json({ data: user });
});

// Admin: delete user
router.delete('/users/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ message: 'User deleted' });
});

// Admin: analytics
router.get('/analytics', authenticate, authorize('ADMIN'), async (req, res) => {
  const [totalUsers, totalCourses, totalEnrollments, totalRevenue] = await Promise.all([
    prisma.user.count(),
    prisma.course.count(),
    prisma.enrollment.count(),
    prisma.enrollment.count({ where: { paymentId: { not: null } } }),
  ]);

  const recentEnrollments = await prisma.enrollment.findMany({
    take: 10,
    orderBy: { enrolledAt: 'desc' },
    include: { student: { select: { name: true } }, course: { select: { title: true, price: true } } },
  });

  const topCourses = await prisma.course.findMany({
    take: 5,
    orderBy: { enrollments: { _count: 'desc' } },
    include: { _count: { select: { enrollments: true } }, instructor: { select: { name: true } } },
  });

  res.json({ data: { totalUsers, totalCourses, totalEnrollments, totalRevenue, recentEnrollments, topCourses } });
});

// Admin: get all courses (including unpublished)
router.get('/courses', authenticate, authorize('ADMIN'), async (req, res) => {
  const courses = await prisma.course.findMany({
    include: { instructor: { select: { name: true } }, _count: { select: { enrollments: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ data: courses });
});

// Instructor analytics
router.get('/instructor/analytics', authenticate, authorize('INSTRUCTOR', 'ADMIN'), async (req: AuthRequest, res) => {
  const instructorId = req.user!.id;
  const courses = await prisma.course.findMany({
    where: { instructorId },
    include: { _count: { select: { enrollments: true } }, reviews: { select: { rating: true } } },
  });

  const totalStudents = courses.reduce((s: number, c: { _count: { enrollments: number } }) => s + c._count.enrollments, 0);
  const totalCourses = courses.length;
  const allReviews = courses.flatMap((c: { reviews: { rating: number }[] }) => c.reviews);
  const avgRating = allReviews.length ? allReviews.reduce((s: number, r: { rating: number }) => s + r.rating, 0) / allReviews.length : 0;

  res.json({ data: { totalStudents, totalCourses, avgRating: Math.round(avgRating * 10) / 10, courses } });
});

// Categories
router.get('/categories', async (req, res) => {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
  res.json({ data: categories });
});

router.post('/categories', authenticate, authorize('ADMIN'), async (req, res) => {
  const { name, slug } = req.body;
  const category = await prisma.category.create({ data: { name, slug } });
  res.status(201).json({ data: category });
});

export default router;
