import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { stripe } from '../lib/stripe';

const router = Router();

// Enroll (free course)
router.post('/:courseId', authenticate, async (req: AuthRequest, res) => {
  const { courseId } = req.params;
  const studentId = req.user!.id;

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const existing = await prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId, courseId } } });
  if (existing) return res.status(409).json({ error: 'Already enrolled' });

  if (course.price > 0) {
    return res.status(402).json({ error: 'This course requires payment' });
  }

  const enrollment = await prisma.enrollment.create({ data: { studentId, courseId } });
  res.status(201).json({ data: enrollment });
});

// Create Stripe checkout session for paid course
router.post('/:courseId/checkout', authenticate, async (req: AuthRequest, res) => {
  const { courseId } = req.params;
  const studentId = req.user!.id;

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const existing = await prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId, courseId } } });
  if (existing) return res.status(409).json({ error: 'Already enrolled' });

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: { name: course.title, images: course.thumbnail ? [course.thumbnail] : [] },
        unit_amount: Math.round(course.price * 100),
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${process.env.CLIENT_URL}/courses/${courseId}?enrolled=true`,
    cancel_url: `${process.env.CLIENT_URL}/courses/${courseId}`,
    metadata: { studentId, courseId },
  });

  res.json({ data: { url: session.url } });
});

// Stripe webhook
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return res.status(400).json({ error: 'Webhook error' });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any;
    const { studentId, courseId } = session.metadata;
    await prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId, courseId } },
      create: { studentId, courseId, paymentId: session.payment_intent },
      update: {},
    });
  }

  res.json({ received: true });
});

// Get my enrollments
router.get('/mine', authenticate, async (req: AuthRequest, res) => {
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: req.user!.id },
    include: {
      course: {
        include: {
          instructor: { select: { id: true, name: true, avatar: true } },
          _count: { select: { lessons: true } },
        },
      },
    },
    orderBy: { enrolledAt: 'desc' },
  });
  res.json({ data: enrollments });
});

export default router;
