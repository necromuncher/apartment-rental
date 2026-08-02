import dotenv from "dotenv";

dotenv.config();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

function optionalEnv(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim() !== "" ? value.trim() : fallback;
}

export const env = {
  port: Number.parseInt(optionalEnv("PORT", "3000"), 10),
  nodeEnv: optionalEnv("NODE_ENV", "development") as "development" | "production" | "test",
  paymongoSecretKey: requireEnv("PAYMONGO_SECRET_KEY"),
  paymongoWebhookSecret: requireEnv("PAYMONGO_WEBHOOK_SECRET"),
  webhookToleranceSeconds: Number.parseInt(
    optionalEnv("WEBHOOK_TOLERANCE_SECONDS", "300"),
    10,
  ),
  paymentSuccessUrl: optionalEnv("PAYMENT_SUCCESS_URL", "apartmentapp://payment-success"),
  paymentCancelUrl: optionalEnv("PAYMENT_CANCEL_URL", "apartmentapp://payment-failed"),
} as const;

export const isProduction = env.nodeEnv === "production";
