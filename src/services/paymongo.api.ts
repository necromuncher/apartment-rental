import { env } from "../config/env";
import type { PaymongoCheckoutSessionApiResponse } from "../types/paymongo.types";
import { AppError } from "../utils/errors";

const PAYMONGO_API_BASE = "https://api.paymongo.com/v1";

export interface CheckoutLineItem {
  currency: string;
  amount: number;
  name: string;
  quantity: number;
}

export interface CreateCheckoutSessionInput {
  billing: { name: string; email: string };
  lineItems: CheckoutLineItem[];
  paymentMethodTypes: string[];
  metadata: Record<string, string>;
  successUrl: string;
  cancelUrl: string;
}

function getAuthHeader(): string {
  return `Basic ${Buffer.from(`${env.paymongoSecretKey}:`).toString("base64")}`;
}

export async function createPaymongoCheckoutSession(
  input: CreateCheckoutSessionInput,
): Promise<PaymongoCheckoutSessionApiResponse["data"]> {
  const response = await fetch(`${PAYMONGO_API_BASE}/checkout_sessions`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      authorization: getAuthHeader(),
    },
    body: JSON.stringify({
      data: {
        attributes: {
          billing: input.billing,
          send_email_receipt: true,
          show_description: true,
          show_line_items: true,
          line_items: input.lineItems,
          payment_method_types: input.paymentMethodTypes,
          metadata: input.metadata,
          success_url: input.successUrl,
          cancel_url: input.cancelUrl,
        },
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new AppError(`PayMongo checkout session failed: ${errorBody}`, 502);
  }

  const json = (await response.json()) as PaymongoCheckoutSessionApiResponse;
  return json.data;
}
