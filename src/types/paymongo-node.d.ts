declare module "paymongo-node" {
  export interface PaymongoError extends Error {
    type: string;
    errors?: Array<{ code: string; detail: string }>;
  }

  export interface PaymentIntentAttributes {
    amount: number;
    currency: string;
    status: string;
    client_key: string;
    description?: string;
    metadata?: Record<string, string>;
  }

  export interface PaymentIntentResource {
    id: string;
    type: string;
    attributes: PaymentIntentAttributes;
  }

  export interface PaymongoEvent {
    id: string;
    type: string;
    attributes: {
      type: string;
      livemode: boolean;
      data: {
        id: string;
        type: string;
        attributes: Record<string, unknown>;
      };
    };
  }

  export interface PaymentIntentCreateParams {
    amount: number;
    currency?: string;
    description?: string;
    statement_descriptor?: string;
    payment_method_allowed?: string[];
    metadata?: Record<string, string>;
  }

  export interface PaymongoClient {
    paymentIntents: {
      create(params: PaymentIntentCreateParams): Promise<PaymentIntentResource>;
      retrieve(id: string): Promise<PaymentIntentResource>;
      capture(id: string, params?: Record<string, unknown>): Promise<PaymentIntentResource>;
      cancel(id: string): Promise<PaymentIntentResource>;
    };
    webhooks: {
      constructEvent(opts: {
        payload: string | Buffer;
        signatureHeader: string;
        webhookSecretKey: string;
      }): PaymongoEvent;
    };
  }

  function Paymongo(secretKey: string): PaymongoClient;
  export = Paymongo;
}
