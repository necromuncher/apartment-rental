import type { Request, Response } from "express";
import { apartmentService } from "../services/apartment.service";
import { BadRequestError } from "../utils/errors";
import { getRouteParam } from "../utils/params";
import { prisma } from "../services/prisma.client";

type ListQuery = {
  city?: string;
  minPrice?: string;
  maxPrice?: string;
  minBedrooms?: string;
  maxBedrooms?: string;
  page?: string;
  size?: string;
};

export class ApartmentController {
  async list(req: Request<unknown, unknown, unknown, ListQuery>, res: Response): Promise<void> {
    const { city, minPrice, maxPrice, minBedrooms, maxBedrooms, page, size } = req.query;

    const minPriceCents = typeof minPrice === "string" && minPrice !== "" ? Math.round(Number(minPrice) * 100) : null;
    const maxPriceCents = typeof maxPrice === "string" && maxPrice !== "" ? Math.round(Number(maxPrice) * 100) : null;
    const minBedroomsNum = typeof minBedrooms === "string" && minBedrooms !== "" ? Number(minBedrooms) : null;
    const maxBedroomsNum = typeof maxBedrooms === "string" && maxBedrooms !== "" ? Number(maxBedrooms) : null;
    const pageNum = page ? Math.max(1, Number(page)) : 1;
    const sizeNum = size ? Math.max(1, Math.min(100, Number(size))) : 20;

    const skip = (pageNum - 1) * sizeNum;

    const results = await apartmentService.findAll({
      city: city ?? null,
      minPriceCents,
      maxPriceCents,
      minBedrooms: minBedroomsNum,
      maxBedrooms: maxBedroomsNum,
      skip,
      take: sizeNum,
    });

    res.json({ data: results });
  }

  async getById(req: Request, res: Response): Promise<void> {
    const id = getRouteParam(req.params, "id");
    const apartment = await apartmentService.findById(id);
    res.json({ data: apartment });
  }

  async create(req: Request, res: Response): Promise<void> {
    const { title, description, address, city, monthlyRentCents, bedrooms, bathrooms } =
      req.body as Record<string, unknown>;

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof address !== "string" ||
      typeof city !== "string" ||
      typeof monthlyRentCents !== "number" ||
      typeof bedrooms !== "number" ||
      typeof bathrooms !== "number"
    ) {
      throw new BadRequestError("Invalid apartment payload");
    }

    const apartment = await apartmentService.create({
      title,
      description,
      address,
      city,
      monthlyRentCents,
      bedrooms,
      bathrooms,
    });

    res.status(201).json({ data: apartment });
  }

  // Simple GCash payment simulation for a confirmed user.
  // Expects body: { userId: string, amount: number }
  async payMonthly(req: Request, res: Response): Promise<void> {
    const id = getRouteParam(req.params, "id");
    const { userId, amount } = req.body as Record<string, unknown>;

    if (typeof userId !== "string" || typeof amount !== "number") {
      throw new BadRequestError("userId and amount are required");
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.confirmed) {
      throw new BadRequestError("User not found or not confirmed");
    }

    const apartment = await prisma.apartment.findUnique({ where: { id } });
    if (!apartment) throw new BadRequestError("Apartment not found");

    // Create a minimal booking record for the payment log (no full booking flow here)
    const booking = await prisma.booking.create({
      data: {
        apartmentId: apartment.id,
        tenantId: user.id,
        startDate: new Date(),
        endDate: new Date(),
        totalAmountCents: Math.round(amount * 100),
        status: "confirmed",
      },
    });

    const payment = await prisma.paymentLog.create({
      data: {
        bookingId: booking.id,
        userId: user.id,
        amountCents: Math.round(amount * 100),
        method: "gcash",
        provider: "gcash",
        providerReference: null,
        status: "completed",
      },
    });

    res.status(201).json({ data: { bookingId: booking.id, paymentId: payment.id } });
  }
}

export const apartmentController = new ApartmentController();
