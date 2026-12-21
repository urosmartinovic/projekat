import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@rentacar.rs' },
    update: {},
    create: {
      name: 'Admin Sistem',
      email: 'admin@rentacar.rs',
      passwordHash: adminPassword,
      role: 'ADMIN',
      phone: '+38160111222',
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'marko@gmail.com' },
    update: {},
    create: {
      name: 'Marko Petrović',
      email: 'marko@gmail.com',
      passwordHash: userPassword,
      role: 'CUSTOMER',
      phone: '+38164333444',
    },
  });

  // Categories
  const suv = await prisma.category.upsert({
    where: { name: 'SUV' },
    update: {},
    create: { name: 'SUV', description: 'Prostrana terenska i porodična vozila' },
  });

  const sedan = await prisma.category.upsert({
    where: { name: 'Limuzina' },
    update: {},
    create: { name: 'Limuzina', description: 'Udobna vozila za duža putovanja' },
  });

  const hatchback = await prisma.category.upsert({
    where: { name: 'Gradski' },
    update: {},
    create: { name: 'Gradski', description: 'Kompaktna i ekonomična vozila' },
  });

  const sport = await prisma.category.upsert({
    where: { name: 'Sportski' },
    update: {},
    create: { name: 'Sportski', description: 'Vrhunske performanse i luksuzna sportska vozila' },
  });

  // --- Original 3 Vehicles ---
  const v1 = await prisma.vehicle.upsert({
    where: { licensePlate: 'LO-123-AA' },
    update: { mileage: 24500 },
    create: {
      categoryId: suv.id,
      brand: 'Volkswagen',
      model: 'Tiguan',
      year: 2023,
      licensePlate: 'LO-123-AA',
      seats: 5,
      transmission: 'AUTOMATIC',
      fuelType: 'DIESEL',
      pricePerDay: 65,
      mileage: 24500,
      imageUrl: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80',
    },
  });

  const v2 = await prisma.vehicle.upsert({
    where: { licensePlate: 'NS-456-BB' },
    update: { mileage: 41200 },
    create: {
      categoryId: sedan.id,
      brand: 'Škoda',
      model: 'Octavia',
      year: 2022,
      licensePlate: 'NS-456-BB',
      seats: 5,
      transmission: 'AUTOMATIC',
      fuelType: 'DIESEL',
      pricePerDay: 48,
      mileage: 41200,
      imageUrl: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80',
    },
  });

  const v3 = await prisma.vehicle.upsert({
    where: { licensePlate: 'NS-789-CC' },
    update: { mileage: 52800 },
    create: {
      categoryId: hatchback.id,
      brand: 'Renault',
      model: 'Clio',
      year: 2021,
      licensePlate: 'NS-789-CC',
      seats: 5,
      transmission: 'MANUAL',
      fuelType: 'PETROL',
      pricePerDay: 30,
      mileage: 52800,
      imageUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80',
    },
  });

  // --- Additional 6 Vehicles (Hybrid, Electric & Performance) ---
  const v4 = await prisma.vehicle.upsert({
    where: { licensePlate: 'BG-911-RS' },
    update: {
      seats: 2,
      transmission: 'AUTOMATIC',
      fuelType: 'PETROL',
      mileage: 6400,
      imageUrl: 'https://imgs.search.brave.com/xDwHF4um1FZEwzBP6SOcynibIQG7D-IAcF8bReF4swk/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZXMuY2xhc3NpYy5j/b20vdmVoaWNsZXMv/ZGRhMjI0MWY3NDlm/N2NmMzJmZWYwNGZl/YjJjZjEyZTkuanBl/Zz9hcj0xNjo5JmF1/dG89Zm9ybWF0JmZp/dD1jcm9wJmg9MzM4/Jnc9NjAw',
    },
    create: {
      categoryId: sport.id,
      brand: 'Porsche',
      model: '911 Carrera S',
      year: 2024,
      licensePlate: 'BG-911-RS',
      seats: 2,
      transmission: 'AUTOMATIC',
      fuelType: 'PETROL',
      pricePerDay: 240,
      mileage: 6400,
      imageUrl: 'https://imgs.search.brave.com/xDwHF4um1FZEwzBP6SOcynibIQG7D-IAcF8bReF4swk/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZXMuY2xhc3NpYy5j/b20vdmVoaWNsZXMv/ZGRhMjI0MWY3NDlm/N2NmMzJmZWYwNGZl/YjJjZjEyZTkuanBl/Zz9hcj0xNjo5JmF1/dG89Zm9ybWF0JmZp/dD1jcm9wJmg9MzM4/Jnc9NjAw',
    },
  });

  const v5 = await prisma.vehicle.upsert({
    where: { licensePlate: 'KG-004-BM' },
    update: {
      seats: 4,
      transmission: 'AUTOMATIC',
      fuelType: 'PETROL',
      mileage: 9800,
      imageUrl: 'https://imgs.search.brave.com/SzEY2BHFlYJAQHYGLpNZKRF39eABvuVpRa_z1aGkCGI/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLmVi/YXlpbWcuY29tL2lt/YWdlcy9nL1Vka0FB/ZVN3VmZ0cTJrT1Yv/cy1sMTYwMC5qcGc',
    },
    create: {
      categoryId: sport.id,
      brand: 'BMW',
      model: 'M4 Competition',
      year: 2024,
      licensePlate: 'KG-004-BM',
      seats: 4,
      transmission: 'AUTOMATIC',
      fuelType: 'PETROL',
      pricePerDay: 195,
      mileage: 9800,
      imageUrl: 'https://imgs.search.brave.com/SzEY2BHFlYJAQHYGLpNZKRF39eABvuVpRa_z1aGkCGI/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLmVi/YXlpbWcuY29tL2lt/YWdlcy9nL1Vka0FB/ZVN3VmZ0cTJrT1Yv/cy1sMTYwMC5qcGc',
    },
  });

  const v6 = await prisma.vehicle.upsert({
    where: { licensePlate: 'SM-600-RS' },
    update: {
      seats: 5,
      transmission: 'AUTOMATIC',
      fuelType: 'PETROL',
      mileage: 14200,
      imageUrl: 'https://imgs.search.brave.com/kkhJ-7sxECr9TEepNJT3cSgAgyTcXrHgEnwZUoVp3rQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tb3Rv/cndlZWsub3JnL3dw/LWNvbnRlbnQvdXBs/b2Fkcy8yMDIzLzEw/LzIwMjMtYXVkaS1y/cy02LWF2YW50LTku/anBn',
    },
    create: {
      categoryId: sport.id,
      brand: 'Audi',
      model: 'RS6 Avant',
      year: 2023,
      licensePlate: 'SM-600-RS',
      seats: 5,
      transmission: 'AUTOMATIC',
      fuelType: 'PETROL',
      pricePerDay: 210,
      mileage: 14200,
      imageUrl: 'https://imgs.search.brave.com/kkhJ-7sxECr9TEepNJT3cSgAgyTcXrHgEnwZUoVp3rQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tb3Rv/cndlZWsub3JnL3dw/LWNvbnRlbnQvdXBs/b2Fkcy8yMDIzLzEw/LzIwMjMtYXVkaS1y/cy02LWF2YW50LTku/anBn',
    },
  });

  const v7 = await prisma.vehicle.upsert({
    where: { licensePlate: 'BG-333-EV' },
    update: {
      seats: 5,
      transmission: 'AUTOMATIC',
      fuelType: 'ELECTRIC',
      mileage: 11500,
      imageUrl: 'https://imgs.search.brave.com/D2ks3V8ROV3xFj36UMs6FsGyJwgJQyb56OiBJa95OrQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9oaXBz/LmhlYXJzdGFwcHMu/Y29tL2htZy1wcm9k/L2ltYWdlcy8yMDI0/LXRlc2xhLW1vZGVs/LTMtbG9uZy1yYW5n/ZS1yd2QtMTIwLTY2/ZmViNjYxMTljNjMu/anBnP2Nyb3A9MC41/NzF4dzowLjQ3OXho/OzAuMTQ2eHcsMC40/MTZ4aCZyZXNpemU9/MTIwMDoq',
    },
    create: {
      categoryId: sedan.id,
      brand: 'Tesla',
      model: 'Model 3 Long Range',
      year: 2024,
      licensePlate: 'BG-333-EV',
      seats: 5,
      transmission: 'AUTOMATIC',
      fuelType: 'ELECTRIC',
      pricePerDay: 85,
      mileage: 11500,
      imageUrl: 'https://imgs.search.brave.com/D2ks3V8ROV3xFj36UMs6FsGyJwgJQyb56OiBJa95OrQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9oaXBz/LmhlYXJzdGFwcHMu/Y29tL2htZy1wcm9k/L2ltYWdlcy8yMDI0/LXRlc2xhLW1vZGVs/LTMtbG9uZy1yYW5n/ZS1yd2QtMTIwLTY2/ZmViNjYxMTljNjMu/anBnP2Nyb3A9MC41/NzF4dzowLjQ3OXho/OzAuMTQ2eHcsMC40/MTZ4aCZyZXNpemU9/MTIwMDoq',
    },
  });

  const v8 = await prisma.vehicle.upsert({
    where: { licensePlate: 'NS-202-HY' },
    update: {
      seats: 5,
      transmission: 'AUTOMATIC',
      fuelType: 'HYBRID',
      mileage: 18300,
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_RAV4_Hybrid_(XA50)_DSC_2709.jpg?width=800',
    },
    create: {
      categoryId: suv.id,
      brand: 'Toyota',
      model: 'RAV4 Hybrid',
      year: 2024,
      licensePlate: 'NS-202-HY',
      seats: 5,
      transmission: 'AUTOMATIC',
      fuelType: 'HYBRID',
      pricePerDay: 72,
      mileage: 18300,
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_RAV4_Hybrid_(XA50)_DSC_2709.jpg?width=800',
    },
  });

  const v9 = await prisma.vehicle.upsert({
    where: { licensePlate: 'NI-555-MB' },
    update: {
      seats: 5,
      transmission: 'AUTOMATIC',
      fuelType: 'DIESEL',
      mileage: 21000,
      imageUrl: 'https://imgs.search.brave.com/XvSGOKczLZKinCDbRbmCUoxm29blmLAi0eYA02-6jJs/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWcu/Y2xhc3Npc3RhdGlj/LmRlL2FwaS92MS9t/by1wcm9kL2ltYWdl/cy8xOC8xODFhYmM1/ZC05NGY1LTQwMzct/YmFmYy02ZjNjYzEy/NGU1NTA_cnVsZT1t/by0xNjAw',
    },
    create: {
      categoryId: sedan.id,
      brand: 'Mercedes-Benz',
      model: 'C 220d AMG Line',
      year: 2023,
      licensePlate: 'NI-555-MB',
      seats: 5,
      transmission: 'AUTOMATIC',
      fuelType: 'DIESEL',
      pricePerDay: 90,
      mileage: 21000,
      imageUrl: 'https://imgs.search.brave.com/XvSGOKczLZKinCDbRbmCUoxm29blmLAi0eYA02-6jJs/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWcu/Y2xhc3Npc3RhdGlj/LmRlL2FwaS92MS9t/by1wcm9kL2ltYWdl/cy8xOC8xODFhYmM1/ZC05NGY1LTQwMzct/YmFmYy02ZjNjYzEy/NGU1NTA_cnVsZT1t/by0xNjAw',
    },
  });

  // Only create demo reservation & review if none exist yet
  const existingReservations = await prisma.reservation.count();
  if (existingReservations === 0) {
    await prisma.reservation.create({
      data: {
        userId: customer.id,
        vehicleId: v1.id,
        startDate: new Date('2026-12-20'),
        endDate: new Date('2026-12-23'),
        totalPrice: 195,
        status: 'APPROVED',
      },
    });
  }

  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    await prisma.review.create({
      data: {
        userId: customer.id,
        vehicleId: v1.id,
        rating: 5,
        comment: 'Odličan auto, čist i veoma udoban za put.',
      },
    });
  }

  console.log('Seed complete! Vehicles:', {
    v1: v1.model,
    v2: v2.model,
    v3: v3.model,
    v4: v4.model,
    v5: v5.model,
    v6: v6.model,
    v7: v7.model,
    v8: v8.model,
    v9: v9.model,
  });
}

main()
  .catch((e) => {
    console.error(e);
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });