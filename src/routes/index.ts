import { Router } from "express";
import { healthController } from "../controllers/health.controller";
import { prisma } from "../services/prisma.client";
import apartmentRoutes from "./apartment.routes";
import bookingRoutes from "./booking.routes";
import paymentRoutes from "./payment.routes";
import userRoutes from "./user.routes";

const router = Router();

router.get("/health", (req, res) => {
  healthController.check(req, res);
});

router.use("/apartments", apartmentRoutes);
router.use("/bookings", bookingRoutes);
router.use("/payments", paymentRoutes);
router.use("/users", userRoutes);

// Debug route: list registered routes for troubleshooting
function listRoutes(r: any, prefix = ""): Array<{ method: string; path: string }> {
  const out: Array<{ method: string; path: string }> = [];

  const stack = r.stack || (r._router && r._router.stack) || [];

  for (const layer of stack) {
    if (layer.route && layer.route.path) {
      const methods = layer.route.methods;
      const path = prefix + layer.route.path;
      for (const m of Object.keys(methods)) {
        out.push({ method: m.toUpperCase(), path });
      }
    } else if (layer.name === "router" && layer.handle) {
      const nested = listRoutes(layer.handle, prefix + (layer.regexp && layer.regexp.source ? "" : ""));
      out.push(...nested);
    }
  }

  return out;
}

router.get("/debug/routes", (_req, res) => {
  const routes = listRoutes(router);
  res.json({ data: routes });
});

router.get('/debug/seed-info', async (_req, res) => {
  if (!prisma) return res.status(500).json({ error: { message: 'Prisma client not initialized' } });
  const counts = {
    apartments: await prisma.apartment.count(),
    users: await prisma.user.count(),
    bookings: await prisma.booking.count(),
  };

  const sampleApartments = await prisma.apartment.findMany({ take: 20, orderBy: { createdAt: 'asc' } });
  const sampleUsers = await prisma.user.findMany({ take: 10, orderBy: { createdAt: 'asc' } });

  res.json({ data: { counts, apartments: sampleApartments.map(a => ({ id: a.id, title: a.title, city: a.city, monthlyRentCents: a.monthlyRentCents, bedrooms: a.bedrooms, imageUrl: a.imageUrl })), users: sampleUsers.map(u => ({ id: u.id, email: u.email, name: u.name, confirmed: u.confirmed })) } });
});

export default router;
