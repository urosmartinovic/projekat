import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/stats', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const [
      totalVehicles,
      availableVehicles,
      totalUsers,
      reservations,
      pendingDocuments,
      categories,
    ] = await Promise.all([
      prisma.vehicle.count(),
      prisma.vehicle.count({ where: { status: 'AVAILABLE' } }),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.reservation.findMany({
        include: { vehicle: { include: { category: true } } },
      }),
      prisma.userDocument.count({ where: { verified: false } }),
      prisma.category.findMany({ include: { vehicles: true } }),
    ]);

    const totalRevenue = reservations
      .filter((r) => r.status === 'APPROVED' || r.status === 'COMPLETED')
      .reduce((sum, r) => sum + r.totalPrice, 0);

    const statusCounts = {
      PENDING: reservations.filter((r) => r.status === 'PENDING').length,
      APPROVED: reservations.filter((r) => r.status === 'APPROVED').length,
      COMPLETED: reservations.filter((r) => r.status === 'COMPLETED').length,
      CANCELLED: reservations.filter((r) => r.status === 'CANCELLED').length,
    };

    const categoryStats = categories.map((cat) => {
      const catReservations = reservations.filter(
        (r) => r.vehicle.categoryId === cat.id && r.status !== 'CANCELLED'
      );
      return {
        name: cat.name,
        vehicleCount: cat.vehicles.length,
        reservationCount: catReservations.length,
        revenue: catReservations.reduce((sum, r) => sum + r.totalPrice, 0),
      };
    });

    res.json({
      totalVehicles,
      availableVehicles,
      totalUsers,
      totalReservations: reservations.length,
      totalRevenue,
      pendingDocuments,
      statusCounts,
      categoryStats,
    });
  } catch (err) {
    next(err);
  }
});

export default router;