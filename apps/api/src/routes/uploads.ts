import { Router } from 'express';
import multer from 'multer';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import cloudinary from '../lib/cloudinary';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 500 * 1024 * 1024 } });

async function uploadToCloudinary(buffer: Buffer, folder: string, resourceType: 'image' | 'video' | 'raw') {
  return new Promise<{ url: string; publicId: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error || !result) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

router.post('/image', authenticate, authorize('INSTRUCTOR', 'ADMIN'), upload.single('file'), async (req: AuthRequest, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file provided' });
  const result = await uploadToCloudinary(req.file.buffer, 'lms/images', 'image');
  res.json({ data: result });
});

router.post('/video', authenticate, authorize('INSTRUCTOR', 'ADMIN'), upload.single('file'), async (req: AuthRequest, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file provided' });
  const result = await uploadToCloudinary(req.file.buffer, 'lms/videos', 'video');
  res.json({ data: result });
});

router.post('/pdf', authenticate, authorize('INSTRUCTOR', 'ADMIN'), upload.single('file'), async (req: AuthRequest, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file provided' });
  const result = await uploadToCloudinary(req.file.buffer, 'lms/pdfs', 'raw');
  res.json({ data: result });
});

export default router;
