import type { Request, Response } from "express";
import { getRawBody } from "../middleware/rawBody";
import { verifyPaymongoWebhookSignature } from "../services/webhook.service";
import { webhookEventService } from "../services/webhookEvent.service";

const SIGNATURE_HEADER = "paymongo-signature";

export class WebhookController {
  async handlePaymongo(req: Request, res: Response): Promise<void> {
    const rawBody = getRawBody(req);
    const signatureHeader = req.headers[SIGNATURE_HEADER];

    const payload = verifyPaymongoWebhookSignature(
      rawBody,
      typeof signatureHeader === "string" ? signatureHeader : undefined,
    );

    // Acknowledge immediately; process asynchronously to stay within PayMongo timeout
    res.status(200).json({ received: true });

    setImmediate(() => {
      void webhookEventService.handleVerifiedEvent(payload).catch((error: unknown) => {
        console.error("[webhook] Async processing failed", error);
      });
    });
  }
}

export const webhookController = new WebhookController();
