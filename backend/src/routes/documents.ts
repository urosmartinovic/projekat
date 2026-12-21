import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { prisma } from '../lib/prisma';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// GET /api/documents/my (Customer - list own uploaded documents)
router.get('/my', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const docs = await prisma.userDocument.findMany({
      where: { userId: req.user!.id },
      orderBy: { uploadedAt: 'desc' },
    });
    res.json(docs);
  } catch (err) {
    next(err);
  }
});

// POST /api/documents (Customer - upload driver's license / ID)
router.post('/', requireAuth, upload.single('file'), async (req: AuthRequest, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Fajl dokumenta je obavezan.' });
    }

    const type = req.body.type || 'DRIVERS_LICENSE';
    const fileUrl = `/uploads/${req.file.filename}`;

    const doc = await prisma.userDocument.create({
      data: {
        userId: req.user!.id,
        type,
        fileUrl,
        verified: false,
      },
    });

    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

// GET /api/documents (Admin - all uploaded documents)
router.get('/', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const docs = await prisma.userDocument.findMany({
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { uploadedAt: 'desc' },
    });
    res.json(docs);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/documents/:id/verify (Admin - verify document)
router.patch('/:id/verify', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const doc = await prisma.userDocument.update({
      where: { id },
      data: { verified: Boolean(req.body.verified) },
    });
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

export default router;