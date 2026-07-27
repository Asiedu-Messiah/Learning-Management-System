import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router({ mergeParams: true });

const quizSchema = z.object({
  title: z.string().min(2),
  timeLimit: z.number().int().positive().optional(),
  questions: z.array(z.object({
    text: z.string(),
    type: z.enum(['MULTIPLE_CHOICE', 'TRUE_FALSE', 'FILL_BLANK']),
    options: z.array(z.string()).optional(),
    answer: z.string(),
    order: z.number().int(),
  })).min(1),
});

const attemptSchema = z.object({
  answers: z.record(z.string()),
});

// Get quizzes for a course
router.get('/', authenticate, async (req, res) => {
  const quizzes = await prisma.quiz.findMany({
    where: { courseId: req.params.courseId },
    include: { _count: { select: { questions: true } } },
  });
  res.json({ data: quizzes });
});

// Get single quiz with questions
router.get('/:quizId', authenticate, async (req, res) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: req.params.quizId },
    include: { questions: { orderBy: { order: 'asc' } } },
  });
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  // Hide answers from students
  const sanitized = { ...quiz, questions: quiz.questions.map((q: Record<string, unknown>) => { const { answer: _a, ...rest } = q; return rest; }) };
  res.json({ data: sanitized });
});

// Create quiz
router.post('/', authenticate, authorize('INSTRUCTOR', 'ADMIN'), validate(quizSchema), async (req: AuthRequest, res) => {
  const { title, timeLimit, questions } = req.body;
  const quiz = await prisma.quiz.create({
    data: {
      title,
      timeLimit,
      courseId: req.params.courseId,
      questions: { create: questions },
    },
    include: { questions: true },
  });
  res.status(201).json({ data: quiz });
});

// Submit quiz attempt
router.post('/:quizId/attempt', authenticate, validate(attemptSchema), async (req: AuthRequest, res) => {
  const { answers } = req.body;
  const questions = await prisma.question.findMany({ where: { quizId: req.params.quizId } });

  let score = 0;
  for (const q of questions) {
    if (answers[q.id]?.toLowerCase().trim() === q.answer.toLowerCase().trim()) score++;
  }

  const attempt = await prisma.quizAttempt.create({
    data: {
      studentId: req.user!.id,
      quizId: req.params.quizId,
      score,
      total: questions.length,
      answers,
    },
  });

  // Return correct answers for review
  res.json({ data: { attempt, questions } });
});

// Get my attempts
router.get('/:quizId/attempts', authenticate, async (req: AuthRequest, res) => {
  const attempts = await prisma.quizAttempt.findMany({
    where: { quizId: req.params.quizId, studentId: req.user!.id },
    orderBy: { completedAt: 'desc' },
  });
  res.json({ data: attempts });
});

export default router;
