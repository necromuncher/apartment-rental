import type { Booking, CreateBookingInput } from "../models/booking.model";
import { BadRequestError, NotFoundError } from "../utils/errors";
import { prisma } from "./prisma.client";
import { apartmentService } from "./apartment.service";

function calculateMonths(moveInDate: string, moveOutDate: string): number {
  const moveIn = new Date(moveInDate);
  const moveOut = new Date(moveOutDate);

  if (Number.isNaN(moveIn.getTime()) || Number.isNaN(moveOut.getTime())) {
    throw new BadRequestError("Invalid move-in or move-out date");
  }

  if (moveOut <= moveIn) {
    throw new BadRequestError("Move-out date must be after move-in date");
  }

  const months =
    (moveOut.getFullYear() - moveIn.getFullYear()) * 12 +
    (moveOut.getMonth() - moveIn.getMonth());

  return Math.max(months, 1);
}

export class BookingService {
  async findAll(): Promise<Booking[]> {
    const results = await prisma.booking.findMany({ orderBy: { createdAt: "desc" } });
    return results.map((b) => ({
      id: b.id,
      apartmentId: b.apartmentId,
      tenantName: (b as any).tenantName ?? "",
      tenantEmail: (b as any).tenantEmail ?? "",
      moveInDate: b.startDate.toISOString(),
      moveOutDate: b.endDate.toISOString(),
      totalAmountCents: b.totalAmountCents,
      status: b.status as Booking["status"],
      paymentIntentId: (b as any).paymentIntentId ?? null,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    }));
  }

  async findById(id: string): Promise<Booking> {
    const b = await prisma.booking.findUnique({ where: { id } });
    if (!b) throw new NotFoundError("Booking");
    return {
      id: b.id,
      apartmentId: b.apartmentId,
      tenantName: (b as any).tenantName ?? "",
      tenantEmail: (b as any).tenantEmail ?? "",
      moveInDate: b.startDate.toISOString(),
      moveOutDate: b.endDate.toISOString(),
      totalAmountCents: b.totalAmountCents,
      status: b.status as Booking["status"],
      paymentIntentId: (b as any).paymentIntentId ?? null,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    };
  }

  async findByPaymentIntentId(paymentIntentId: string): Promise<Booking | null> {
    const b = await prisma.booking.findFirst({ where: { paymentIntentId } });
    if (!b) return null;
    return {
      id: b.id,
      apartmentId: b.apartmentId,
      tenantName: b.tenantId ?? "",
      tenantEmail: "",
      moveInDate: b.startDate.toISOString(),
      moveOutDate: b.endDate.toISOString(),
      totalAmountCents: b.totalAmountCents,
      status: b.status as Booking["status"],
      paymentIntentId: (b as any).paymentIntentId ?? null,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    };
  }

  async create(input: CreateBookingInput): Promise<Booking> {
    // Ensure apartment exists and is available
    const apartment = await apartmentService.findById(input.apartmentId);

    if (apartment.status !== "available") {
      throw new BadRequestError("Apartment is not available for booking");
    }

    const months = calculateMonths(input.moveInDate, input.moveOutDate);

    const b = await prisma.booking.create({
      data: {
        apartmentId: input.apartmentId,
        tenantId: null,
        tenantName: (input as any).tenantName ?? null,
        tenantEmail: (input as any).tenantEmail ?? null,
        startDate: new Date(input.moveInDate),
        endDate: new Date(input.moveOutDate),
        totalAmountCents: apartment.monthlyRentCents * months,
        status: "pending_payment",
      },
    });

    return {
      id: b.id,
      apartmentId: b.apartmentId,
      tenantName: "",
      tenantEmail: "",
      moveInDate: b.startDate.toISOString(),
      moveOutDate: b.endDate.toISOString(),
      totalAmountCents: b.totalAmountCents,
      status: b.status as Booking["status"],
      paymentIntentId: (b as any).paymentIntentId ?? null,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    };
  }

  async attachPaymentIntent(bookingId: string, paymentIntentId: string): Promise<Booking> {
    const b = await prisma.booking.update({ where: { id: bookingId }, data: { paymentIntentId } });
    return this.findById(b.id);
  }

  async attachCheckoutSession(bookingId: string, checkoutSessionId: string): Promise<Booking> {
    const b = await prisma.booking.update({ where: { id: bookingId }, data: { checkoutSessionId } });
    return this.findById(b.id);
  }

  async markConfirmed(bookingId: string): Promise<Booking> {
    const b = await prisma.booking.update({ where: { id: bookingId }, data: { status: "confirmed" } });
    return this.findById(b.id);
  }

  async markCancelled(bookingId: string): Promise<Booking> {
    const b = await prisma.booking.update({ where: { id: bookingId }, data: { status: "cancelled" } });
    return this.findById(b.id);
  }
}

export const bookingService = new BookingService();
