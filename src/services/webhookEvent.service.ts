import type { PaymongoWebhookPayload } from "../types/paymongo.types";
import { bookingService } from "./booking.service";
import { paymentService } from "./payment.service";

function extractPaymentIntentId(payload: PaymongoWebhookPayload): string | null {
  const resource = payload.attributes.data;
  const attributes = resource.attributes;

  if (resource.type === "payment_intent") {
    return resource.id;
  }

  if (typeof attributes["payment_intent_id"] === "string") {
    return attributes["payment_intent_id"];
  }

  return null;
}

export class WebhookEventService {
  async handleVerifiedEvent(payload: PaymongoWebhookPayload): Promise<void> {
    const eventType = payload.attributes.type;
    const paymentIntentId = extractPaymentIntentId(payload);

    if (!paymentIntentId) {
      console.warn("[webhook] No payment intent ID in event", payload.id);
      return;
    }

    const booking = await bookingService.findByPaymentIntentId(paymentIntentId);
    if (!booking) {
      console.warn("[webhook] No booking for payment intent", paymentIntentId);
      return;
    }

    switch (eventType) {
      case "payment.paid":
      case "payment_intent.succeeded": {
        paymentService.updateStatusByPaymentIntentId(
          paymentIntentId,
          "paid",
          payload.id,
        );
        await bookingService.markConfirmed(booking.id);
        console.info("[webhook] Booking confirmed", booking.id);
        break;
      }
      case "payment.failed":
      case "payment_intent.payment_failed": {
        paymentService.updateStatusByPaymentIntentId(
          paymentIntentId,
          "failed",
          payload.id,
        );
        await bookingService.markCancelled(booking.id);
        console.info("[webhook] Booking cancelled due to failed payment", booking.id);
        break;
      }
      case "payment.refunded":
      case "payment.refund.updated": {
        paymentService.updateStatusByPaymentIntentId(
          paymentIntentId,
          "refunded",
          payload.id,
        );
        await bookingService.markCancelled(booking.id);
        console.info("[webhook] Booking cancelled due to refund", booking.id);
        break;
      }
      default:
        console.info("[webhook] Unhandled event type", eventType);
    }
  }
}

export const webhookEventService = new WebhookEventService();
