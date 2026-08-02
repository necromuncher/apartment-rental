const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

async function main() {
  console.log('Seeding database (full reset)...');

  // wipe existing data for a clean test DB
  await prisma.paymentLog.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.apartment.deleteMany();
  await prisma.user.deleteMany();

  // Users
  const alice = await prisma.user.create({
    data: { email: 'alice@example.com', name: 'Alice Tenant', confirmed: true },
  });

  const bob = await prisma.user.create({
    data: { email: 'bob@example.com', name: 'Bob Prospective', confirmed: false },
  });

  const owner = await prisma.user.create({
    data: { email: 'owner@example.com', name: 'Charles Owner', confirmed: true },
  });

  // Add additional test users
  const extraUsers = [];
  for (let i = 0; i < 5; i++) {
    const u = await prisma.user.create({ data: { email: `test${i}@example.com`, name: `Test User ${i}`, confirmed: i % 2 === 0 } });
    extraUsers.push(u);
  }

  // Apartments: create 20 varied entries for UI testing
  const cities = ['Makati', 'Taguig', 'Quezon City', 'Manila', 'Pasig', 'Mandaluyong'];
  const apartments = [];
  for (let i = 0; i < 20; i++) {
    const city = cities[i % cities.length];
    const title = `${1 + (i % 4)}BR Apt ${i + 1} in ${city}`;
    const rent = 1500000 + (i * 50000);
    const apt = await prisma.apartment.create({
      data: {
        title,
        description: `Sample apartment ${i + 1} in ${city}`,
        address: `${10 + i} Sample St`,
        city,
        monthlyRentCents: rent,
        bedrooms: (i % 4) + 1,
        bathrooms: 1 + (i % 2),
        ownerId: owner.id,
        imageUrl: `https://picsum.photos/seed/apt${i + 1}/400/300`,
        status: i % 5 === 0 ? 'occupied' : 'available',
      },
    });
    apartments.push(apt);
  }

  // Bookings to exercise flows
  // Create some bookings (pending, confirmed, cancelled) across apartments
  const bookingPending = await prisma.booking.create({
    data: {
      apartmentId: apartments[0].id,
      tenantId: alice.id,
      tenantName: alice.name,
      tenantEmail: alice.email,
      startDate: new Date(),
      endDate: addMonths(new Date(), 1),
      totalAmountCents: apartments[0].monthlyRentCents,
      status: 'pending_payment',
    },
  });

  const bookingConfirmed = await prisma.booking.create({
    data: {
      apartmentId: apartments[1].id,
      tenantId: alice.id,
      tenantName: alice.name,
      tenantEmail: alice.email,
      startDate: new Date(),
      endDate: addMonths(new Date(), 6),
      totalAmountCents: apartments[1].monthlyRentCents * 6,
      status: 'confirmed',
    },
  });

  const bookingCancelled = await prisma.booking.create({
    data: {
      apartmentId: apartments[2].id,
      tenantId: bob.id,
      tenantName: bob.name,
      tenantEmail: bob.email,
      startDate: new Date(),
      endDate: addMonths(new Date(), 1),
      totalAmountCents: apartments[2].monthlyRentCents,
      status: 'cancelled',
    },
  });

  // Additional bookings for UI testing
  for (let i = 3; i < 8; i++) {
    await prisma.booking.create({
      data: {
        apartmentId: apartments[i].id,
        tenantId: extraUsers[i % extraUsers.length].id,
        tenantName: extraUsers[i % extraUsers.length].name,
        tenantEmail: extraUsers[i % extraUsers.length].email,
        startDate: new Date(),
        endDate: addMonths(new Date(), 1 + (i % 3)),
        totalAmountCents: apartments[i].monthlyRentCents * (1 + (i % 3)),
        status: i % 2 === 0 ? 'confirmed' : 'pending_payment',
      },
    });
  }

  // Payment logs
  await prisma.paymentLog.create({
    data: {
      bookingId: bookingConfirmed.id,
      userId: alice.id,
      amountCents: bookingConfirmed.totalAmountCents,
      method: 'gcash',
      provider: 'gcash',
      providerReference: 'GCASH_REF_123',
      status: 'completed',
    },
  });

  await prisma.paymentLog.create({
    data: {
      bookingId: bookingPending.id,
      userId: alice.id,
      amountCents: bookingPending.totalAmountCents,
      method: 'checkout_session',
      provider: 'paymongo',
      providerReference: null,
      status: 'pending',
    },
  });

  console.log('Seeding complete. Created:', {
    users: [alice.email, bob.email, owner.email],
    apartments: apartments.map((a) => a.title),
    bookings: [bookingPending.id, bookingConfirmed.id, bookingCancelled.id],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
