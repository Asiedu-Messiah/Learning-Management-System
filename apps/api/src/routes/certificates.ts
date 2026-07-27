import { Router } from 'express';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import QRCode from 'qrcode';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Issue certificate (called after 100% progress)
router.post('/:courseId', authenticate, async (req: AuthRequest, res) => {
  const { courseId } = req.params;
  const studentId = req.user!.id;

  // Check enrollment
  const enrollment = await prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId, courseId } } });
  if (!enrollment) return res.status(403).json({ error: 'Not enrolled' });

  // Check 100% completion
  const totalLessons = await prisma.lesson.count({ where: { courseId } });
  const completedLessons = await prisma.progress.count({ where: { studentId, courseId, completed: true } });
  if (completedLessons < totalLessons) {
    return res.status(400).json({ error: 'Course not completed yet' });
  }

  const existing = await prisma.certificate.findUnique({ where: { studentId_courseId: { studentId, courseId } } });
  if (existing) return res.json({ data: existing });

  const certificate = await prisma.certificate.create({ data: { studentId, courseId } });
  res.status(201).json({ data: certificate });
});

// Download certificate PDF
router.get('/:certificateId/download', async (req, res) => {
  const cert = await prisma.certificate.findUnique({
    where: { certificateId: req.params.certificateId },
    include: {
      student: { select: { name: true } },
      course: { include: { instructor: { select: { name: true } } } },
    },
  });
  if (!cert) return res.status(404).json({ error: 'Certificate not found' });

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([842, 595]); // A4 landscape
  const { width, height } = page.getSize();
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Background
  page.drawRectangle({ x: 0, y: 0, width, height, color: rgb(0.98, 0.97, 0.93) });
  page.drawRectangle({ x: 20, y: 20, width: width - 40, height: height - 40, borderColor: rgb(0.7, 0.6, 0.2), borderWidth: 3 });

  // Title
  page.drawText('Certificate of Completion', { x: 200, y: height - 100, size: 36, font: boldFont, color: rgb(0.2, 0.2, 0.5) });
  page.drawText('This certifies that', { x: 330, y: height - 160, size: 16, font });
  page.drawText(cert.student.name, { x: width / 2 - (cert.student.name.length * 10), y: height - 210, size: 28, font: boldFont, color: rgb(0.1, 0.1, 0.4) });
  page.drawText('has successfully completed', { x: 300, y: height - 260, size: 16, font });
  page.drawText(cert.course.title, { x: width / 2 - (cert.course.title.length * 7), y: height - 310, size: 22, font: boldFont, color: rgb(0.2, 0.4, 0.2) });
  page.drawText(`Instructor: ${cert.course.instructor.name}`, { x: 60, y: 120, size: 14, font });
  page.drawText(`Date: ${new Date(cert.issuedAt).toLocaleDateString()}`, { x: 60, y: 95, size: 14, font });
  page.drawText(`Certificate ID: ${cert.certificateId}`, { x: 60, y: 70, size: 10, font, color: rgb(0.5, 0.5, 0.5) });

  // QR Code
  const verifyUrl = `${process.env.CLIENT_URL}/verify-certificate/${cert.certificateId}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl);
  const qrImageBytes = Buffer.from(qrDataUrl.split(',')[1], 'base64');
  const qrImage = await pdfDoc.embedPng(qrImageBytes);
  page.drawImage(qrImage, { x: width - 160, y: 60, width: 100, height: 100 });

  const pdfBytes = await pdfDoc.save();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="certificate-${cert.certificateId}.pdf"`);
  res.send(Buffer.from(pdfBytes));
});

// Get my certificates
router.get('/mine', authenticate, async (req: AuthRequest, res) => {
  const certs = await prisma.certificate.findMany({
    where: { studentId: req.user!.id },
    include: { course: { select: { id: true, title: true, thumbnail: true } } },
    orderBy: { issuedAt: 'desc' },
  });
  res.json({ data: certs });
});

// Verify certificate (public)
router.get('/verify/:certificateId', async (req, res) => {
  const cert = await prisma.certificate.findUnique({
    where: { certificateId: req.params.certificateId },
    include: {
      student: { select: { name: true } },
      course: { select: { title: true } },
    },
  });
  if (!cert) return res.status(404).json({ error: 'Certificate not found' });
  res.json({ data: cert });
});

export default router;
