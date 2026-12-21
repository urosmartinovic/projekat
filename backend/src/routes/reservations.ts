import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

function calculateDays(start: Date, end: Date): number {
  const diff = end.getTime() - start.getTime();
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

// GET /api/reservations/my (Customer - view previous & active reservations)
router.get('/my', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const reservations = await prisma.reservation.findMany({
      where: { userId: req.user!.id },
      include: { vehicle: { include: { category: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(reservations);
  } catch (err) {
    next(err);
  }
});

// POST /api/reservations (Customer - create reservation)
router.post('/', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const { vehicleId, startDate, endDate } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ error: 'Datum završetka mora biti nakon datuma početka.' });
    }

    const vehicle = await prisma.vehicle.findUnique({ where: { id: Number(vehicleId) } });
    if (!vehicle || vehicle.status !== 'AVAILABLE') {
      return res.status(400).json({ error: 'Vozilo trenutno nije dostupno za iznajmljivanje.' });
    }

    // Check overlapping reservations
    const overlap = await prisma.reservation.findFirst({
      where: {
        vehicleId: vehicle.id,
        status: { in: ['PENDING', 'APPROVED'] },
        AND: [{ startDate: { lt: end } }, { endDate: { gt: start } }],
      },
    });

    if (overlap) {
      return res.status(409).json({ error: 'Vozilo je već rezervisano u izabranom terminu.' });
    }

    const days = calculateDays(start, end);
    const totalPrice = days * vehicle.pricePerDay;

    const reservation = await prisma.reservation.create({
      data: {
        userId: req.user!.id,
        vehicleId: vehicle.id,
        startDate: start,
        endDate: end,
        totalPrice,
        status: 'PENDING',
      },
      include: { vehicle: true },
    });

    res.status(201).json(reservation);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/reservations/:id (Customer - edit dates or cancel existing reservation)
router.patch('/:id', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const id = Number(req.params.id);
    const { startDate, endDate, status } = req.body;

    const existing = await prisma.reservation.findUnique({
      where: { id },
      include: { vehicle: true },
    });

    if (!existing) return res.status(404).json({ error: 'Rezervacija nije pronađena.' });
    if (existing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Nemate pravo izmene ove rezervacije.' });
    }

    if (status === 'CANCELLED') {
      const cancelled = await prisma.reservation.update({
        where: { id },
        data: { status: 'CANCELLED' },
        include: { vehicle: true },
      });
      return res.json(cancelled);
    }

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end <= start) {
        return res.status(400).json({ error: 'Datum završetka mora biti nakon datuma početka.' });
      }

      const overlap = await prisma.reservation.findFirst({
        where: {
          id: { not: id },
          vehicleId: existing.vehicleId,
          status: { in: ['PENDING', 'APPROVED'] },
          AND: [{ startDate: { lt: end } }, { endDate: { gt: start } }],
        },
      });

      if (overlap) {
        return res.status(409).json({ error: 'Novi termin se preklapa sa postojećom rezervacijom.' });
      }

      const days = calculateDays(start, end);
      const totalPrice = days * existing.vehicle.pricePerDay;

      const updated = await prisma.reservation.update({
        where: { id },
        data: { startDate: start, endDate: end, totalPrice, status: 'PENDING' },
        include: { vehicle: true },
      });
      return res.json(updated);
    }

    res.status(400).json({ error: 'Nisu prosleđeni validni podaci za izmenu.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/reservations (Admin - all reservations)
router.get('/', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const all = await prisma.reservation.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        vehicle: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(all);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/reservations/:id/status (Admin - approve/complete/reject)
router.patch('/:id/status', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const updated = await prisma.reservation.update({
      where: { id },
      data: { status },
      include: {
        user: { select: { id: true, name: true, email: true } },
        vehicle: true,
      },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;