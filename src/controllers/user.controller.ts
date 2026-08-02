import type { Request, Response } from "express";
import { prisma } from "../services/prisma.client";

export class UserController {
  async findByEmail(req: Request, res: Response): Promise<void> {
    const email = req.query.email as string | undefined;
    if (!email) {
      res.status(400).json({ error: { message: "email query param required" } });
      return;
    }

    if (!prisma) {
      res.status(500).json({ error: { message: "Prisma client not initialized. Run `npx prisma generate` and restart the server." } });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(404).json({ error: { message: "User not found" } });
      return;
    }

    res.json({ data: { id: user.id, email: user.email, name: user.name, confirmed: user.confirmed } });
  }
}

export const userController = new UserController();

// Search users by partial email or name
export async function searchUsers(req: Request, res: Response): Promise<void> {
  const q = (req.query.q as string | undefined) || "";
  if (q.trim() === "") {
    res.json({ data: [] });
    return;
  }

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { email: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
      ],
    },
    take: 10,
  });

  res.json({ data: users.map((u) => ({ id: u.id, email: u.email, name: u.name, confirmed: u.confirmed })) });
}

// List bookings for a user id
export async function findBookingsForUser(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;
  const bookings = await prisma.booking.findMany({
    where: { tenantId: id },
    include: { apartment: true },
    orderBy: { createdAt: "desc" },
  });

  const out = bookings.map((b) => ({
    id: b.id,
    apartmentId: b.apartmentId,
    apartmentTitle: b.apartment?.title ?? null,
    apartmentImage: (b.apartment as any)?.imageUrl ?? null,
    tenantName: (b as any).tenantName ?? null,
    tenantEmail: (b as any).tenantEmail ?? null,
    moveInDate: b.startDate.toISOString(),
    moveOutDate: b.endDate.toISOString(),
    totalAmountCents: b.totalAmountCents,
    status: b.status,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
  }));

  res.json({ data: out });
}
