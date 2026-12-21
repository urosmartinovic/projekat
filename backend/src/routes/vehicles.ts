import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/vehicles (Public - search & filters)
router.get('/', async (req, res, next) => {
  try {
    const { search, categoryId, transmission, fuelType, maxPrice, status } = req.query;

    const where: any = {};

    if (search) {
      where.OR = [
        { brand: { contains: String(search) } },
        { model: { contains: String(search) } },
      ];
    }
    if (categoryId) where.categoryId = Number(categoryId);
    if (transmission) where.transmission = String(transmission);
    if (fuelType) where.fuelType = String(fuelType);
    if (maxPrice) where.pricePerDay = { lte: Number(maxPrice) };
    if (status) where.status = String(status);

    const vehicles = await prisma.vehicle.findMany({
      where,
      include: {
        category: true,
        reviews: { select: { rating: true } },
      },
      orderBy: { id: 'desc' },
    });

    res.json(vehicles);
  } catch (err) {
    next(err);
  }
});

// GET /api/vehicles/categories
router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await prisma.category.findMany();
    res.json(categories);
  } catch (err) {
    next(err);
  }
});

// GET /api/vehicles/:id (Public - details + reviews + booked dates)
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        category: true,
        reviews: {
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
        },
        reservations: {
          where: { status: { in: ['PENDING', 'APPROVED'] } },
          select: { startDate: true, endDate: true },
        },
      },
    });

    if (!vehicle) return res.status(404).json({ error: 'Vozilo nije pronađeno.' });
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
});

// POST /api/vehicles/:id/reviews (Authenticated customer review)
router.post('/:id/reviews', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const vehicleId = Number(req.params.id);
    const { rating, comment } = req.body;

    const review = await prisma.review.create({
      data: {
        userId: req.user!.id,
        vehicleId,
        rating: Number(rating),
        comment,
      },
      include: { user: { select: { name: true } } },
    });

    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
});

// POST /api/vehicles (Admin - Create vehicle)
router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const {
      categoryId,
      brand,
      model,
      year,
      licensePlate,
      seats,
      transmission,
      fuelType,
      pricePerDay,
      imageUrl,
    } = req.body;

    const vehicle = await prisma.vehicle.create({
      data: {
        categoryId: Number(categoryId),
        brand,
        model,
        year: Number(year),
        licensePlate,
        seats: Number(seats) || 5,
        transmission,
        fuelType,
        pricePerDay: Number(pricePerDay),
        imageUrl:
          imageUrl ||
          'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
      },
      include: { category: true },
    });

    res.status(201).json(vehicle);
  } catch (err) {
    next(err);
  }
});

// PUT /api/vehicles/:id (Admin - Update vehicle)
router.put('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const {
      categoryId,
      brand,
      model,
      year,
      licensePlate,
      seats,
      transmission,
      fuelType,
      pricePerDay,
      imageUrl,
      status,
    } = req.body;

    const updated = await prisma.vehicle.update({
      where: { id },
      data: {
        categoryId: Number(categoryId),
        brand,
        model,
        year: Number(year),
        licensePlate,
        seats: Number(seats),
        transmission,
        fuelType,
        pricePerDay: Number(pricePerDay),
        imageUrl,
        status,
      },
      include: { category: true },
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/vehicles/:id (Admin - Delete vehicle)
router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.reservation.deleteMany({ where: { vehicleId: id } });
    await prisma.review.deleteMany({ where: { vehicleId: id } });
    await prisma.vehicle.delete({ where: { id } });
    res.json({ message: 'Vozilo uspešno obrisano.' });
  } catch (err) {
    next(err);
  }
});

export default router;