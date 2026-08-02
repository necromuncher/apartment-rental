import type { Request, Response } from "express";
import { bookingService } from "../services/booking.service";
import { paymentService } from "../services/payment.service";
import type { CreateGCashCheckoutDto } from "../types/paymongo.types";
import { BadRequestError } from "../utils/errors";
import { getRouteParam } from "../utils/params";

function parseGCashCheckoutBody(body: Record<string, unknown>): CreateGCashCheckoutDto {
  const { bookingId, amount, apartmentTitle, userEmail, userName } = body;

  if (
    typeof bookingId !== "string" ||
    typeof amount !== "number" ||
    typeof apartmentTitle !== "string" ||
    typeof userEmail !== "string" ||
    typeof userName !== "string"
  ) {
    throw new BadRequestError(
      "bookingId, amount, apartmentTitle, userEmail, and userName are required",
    );
  }

  if (amount <= 0) {
    throw new BadRequestError("amount must be greater than zero");
  }

  return {
    bookingId,
    amount,
    apartmentTitle,
    userEmail,
    userName,
  };
}

export class PaymentController {
  async createGCashCheckout(req: Request, res: Response): Promise<void> {
    const dto = parseGCashCheckoutBody(req.body as Record<string, unknown>);
    const result = await paymentService.createGCashCheckoutSession(dto);

    res.status(200).json({
      checkoutUrl: result.checkoutUrl,
      sessionId: result.sessionId,
    });
  }

  async createIntent(req: Request, res: Response): Promise<void> {
    const { bookingId, amount, currency, description } = req.body as Record<string, unknown>;

    if (typeof bookingId !== "string" || typeof amount !== "number") {
      throw new BadRequestError("bookingId and amount are required");
    }

    const booking = await bookingService.findById(bookingId);

    const result = await paymentService.createPaymentIntent({
      bookingId,
      amount,
      ...(typeof currency === "string" ? { currency } : {}),
      ...(typeof description === "string" ? { description } : {}),
    });

    res.status(201).json({
      data: result,
      booking: {
        id: booking.id,
        totalAmountCents: booking.totalAmountCents,
        status: booking.status,
      },
    });
  }

  getByBookingId(req: Request, res: Response): void {
    const bookingId = getRouteParam(req.params, "bookingId");
    const payment = paymentService.findByBookingId(bookingId);
    res.json({ data: payment ?? null });
  }
}

export const paymentController = new PaymentController();
