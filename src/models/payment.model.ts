export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type PaymentMethod = "payment_intent" | "checkout_session";

export interface PaymentRecord {
  id: string;
  bookingId: string;
  paymentIntentId: string | null;
  checkoutSessionId: string | null;
  paymentMethod: PaymentMethod;
  amountCents: number;
  currency: string;
  status: PaymentStatus;
  paymongoEventId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentRecordInput {
  bookingId: string;
  amountCents: number;
  currency: string;
  paymentMethod: PaymentMethod;
  paymentIntentId?: string | null;
  checkoutSessionId?: string | null;
}
