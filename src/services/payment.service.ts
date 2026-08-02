import { randomUUID } from "node:crypto";
import type { CreatePaymentRecordInput, PaymentRecord, PaymentStatus } from "../models/payment.model";
import type {
  CreateGCashCheckoutDto,
  CreatePaymentIntentDto,
  GCashCheckoutResponse,
  PaymentIntentResponse,
} from "../types/paymongo.types";
import { BadRequestError, NotFoundError } from "../utils/errors";
import { bookingService } from "./booking.service";
import { createPaymongoCheckoutSession } from "./paymongo.api";
import { getPaymongoClient } from "./paymongo.client";
import { env } from "../config/env";

const payments = new Map<string, PaymentRecord>();
const paymentsByIntentId = new Map<string, PaymentRecord>();
const paymentsByCheckoutSessionId = new Map<string, PaymentRecord>();

export class PaymentService {
  findByBookingId(bookingId: string): PaymentRecord | undefined {
    return Array.from(payments.values()).find((payment) => payment.bookingId === bookingId);
  }

  findByPaymentIntentId(paymentIntentId: string): PaymentRecord | undefined {
    return paymentsByIntentId.get(paymentIntentId);
  }

  findByCheckoutSessionId(checkoutSessionId: string): PaymentRecord | undefined {
    return paymentsByCheckoutSessionId.get(checkoutSessionId);
  }

  async createGCashCheckoutSession(dto: CreateGCashCheckoutDto): Promise<GCashCheckoutResponse> {
    const booking = await bookingService.findById(dto.bookingId);

    if (booking.status !== "pending_payment") {
      throw new BadRequestError("Booking is not awaiting payment");
    }

    const amountCents = Math.round(dto.amount * 100);

    if (amountCents !== booking.totalAmountCents) {
      throw new BadRequestError("Payment amount does not match booking total");
    }

    const session = await createPaymongoCheckoutSession({
      billing: {
        name: dto.userName.trim(),
        email: dto.userEmail.trim().toLowerCase(),
      },
      lineItems: [
        {
          currency: "PHP",
          amount: amountCents,
          name: `Rental Payment: ${dto.apartmentTitle.trim()}`,
          quantity: 1,
        },
      ],
      paymentMethodTypes: ["gcash"],
      metadata: { bookingId: dto.bookingId },
      successUrl: env.paymentSuccessUrl,
      cancelUrl: env.paymentCancelUrl,
    });

    await bookingService.attachCheckoutSession(booking.id, session.id);

    this.createRecord({
      bookingId: booking.id,
      amountCents,
      currency: "PHP",
      paymentMethod: "checkout_session",
      checkoutSessionId: session.id,
      paymentIntentId: session.attributes.payment_intent?.id ?? null,
    });

    return {
      checkoutUrl: session.attributes.checkout_url,
      sessionId: session.id,
      bookingId: booking.id,
    };
  }

  async createPaymentIntent(dto: CreatePaymentIntentDto): Promise<PaymentIntentResponse> {
    const booking = await bookingService.findById(dto.bookingId);

    if (booking.status !== "pending_payment") {
      throw new BadRequestError("Booking is not awaiting payment");
    }

    if (dto.amount !== booking.totalAmountCents) {
      throw new BadRequestError("Payment amount does not match booking total");
    }

    const paymongo = getPaymongoClient();
    const currency = dto.currency ?? "PHP";

    const paymentIntent = await paymongo.paymentIntents.create({
      amount: dto.amount,
      currency,
      description: dto.description ?? `Apartment booking ${booking.id}`,
      payment_method_allowed: ["card", "gcash", "grab_pay", "paymaya"],
      metadata: {
        booking_id: booking.id,
        tenant_email: booking.tenantEmail,
      },
    });

    await bookingService.attachPaymentIntent(booking.id, paymentIntent.id);

    this.createRecord({
      bookingId: booking.id,
      amountCents: paymentIntent.attributes.amount,
      currency: paymentIntent.attributes.currency,
      paymentMethod: "payment_intent",
      paymentIntentId: paymentIntent.id,
      checkoutSessionId: null,
    });

    return {
      paymentIntentId: paymentIntent.id,
      clientKey: paymentIntent.attributes.client_key,
      amount: paymentIntent.attributes.amount,
      currency: paymentIntent.attributes.currency,
      status: paymentIntent.attributes.status,
      bookingId: booking.id,
    };
  }

  createRecord(input: CreatePaymentRecordInput): PaymentRecord {
    const now = new Date();
    const record: PaymentRecord = {
      id: randomUUID(),
      bookingId: input.bookingId,
      paymentIntentId: input.paymentIntentId ?? null,
      checkoutSessionId: input.checkoutSessionId ?? null,
      paymentMethod: input.paymentMethod,
      amountCents: input.amountCents,
      currency: input.currency,
      status: "pending",
      paymongoEventId: null,
      createdAt: now,
      updatedAt: now,
    };

    payments.set(record.id, record);

    if (record.paymentIntentId) {
      paymentsByIntentId.set(record.paymentIntentId, record);
    }

    if (record.checkoutSessionId) {
      paymentsByCheckoutSessionId.set(record.checkoutSessionId, record);
    }

    return record;
  }

  updateStatusByPaymentIntentId(
    paymentIntentId: string,
    status: PaymentStatus,
    paymongoEventId: string,
  ): PaymentRecord {
    const record = paymentsByIntentId.get(paymentIntentId);
    if (!record) {
      throw new NotFoundError("Payment record");
    }

    const updated: PaymentRecord = {
      ...record,
      status,
      paymongoEventId,
      updatedAt: new Date(),
    };

    payments.set(record.id, updated);
    paymentsByIntentId.set(paymentIntentId, updated);
    return updated;
  }
}

export const paymentService = new PaymentService();
