export type PaymongoWebhookEventType =
  | "payment.paid"
  | "payment.failed"
  | "payment.refunded"
  | "payment.refund.updated"
  | "source.chargeable"
  | "payment_intent.succeeded"
  | "payment_intent.payment_failed";

export interface PaymongoWebhookPayload {
  id: string;
  type: "event";
  attributes: {
    type: PaymongoWebhookEventType;
    livemode: boolean;
    data: PaymongoWebhookResource;
    created_at: number;
    updated_at: number;
  };
}

export interface PaymongoWebhookResource {
  id: string;
  type: string;
  attributes: Record<string, unknown>;
}

export interface CreatePaymentIntentDto {
  bookingId: string;
  amount: number;
  currency?: string;
  description?: string;
}

export interface PaymentIntentResponse {
  paymentIntentId: string;
  clientKey: string;
  amount: number;
  currency: string;
  status: string;
  bookingId: string;
}

export interface CreateGCashCheckoutDto {
  bookingId: string;
  /** Amount in PHP pesos (e.g. 25000 for ₱25,000). Converted to centavos for PayMongo. */
  amount: number;
  apartmentTitle: string;
  userEmail: string;
  userName: string;
}

export interface GCashCheckoutResponse {
  checkoutUrl: string;
  sessionId: string;
  bookingId: string;
}

interface PaymongoCheckoutSessionAttributes {
  checkout_url: string;
  payment_intent: {
    id: string;
    attributes: Record<string, unknown>;
  } | null;
}

export interface PaymongoCheckoutSessionApiResponse {
  data: {
    id: string;
    type: "checkout_session";
    attributes: PaymongoCheckoutSessionAttributes;
  };
}
