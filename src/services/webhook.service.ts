import crypto from "node:crypto";
import type { PaymongoWebhookPayload } from "../types/paymongo.types";
import { env } from "../config/env";
import { UnauthorizedError } from "../utils/errors";

interface ParsedSignatureHeader {
  timestamp: string;
  testSignature: string;
  liveSignature: string;
}

const SIGNATURE_HEADER = "paymongo-signature";

function parseSignatureHeader(header: string): ParsedSignatureHeader {
  const parts = header.split(",").map((part) => part.trim());
  const parsed: Record<string, string> = {};

  for (const part of parts) {
    const [key, value] = part.split("=");
    if (key && value !== undefined) {
      parsed[key] = value;
    }
  }

  const timestamp = parsed["t"];
  const testSignature = parsed["te"];
  const liveSignature = parsed["li"];

  if (!timestamp || testSignature === undefined || liveSignature === undefined) {
    throw new UnauthorizedError("Invalid PayMongo signature header");
  }

  return { timestamp, testSignature, liveSignature };
}

function computeSignature(timestamp: string, rawBody: Buffer, secret: string): string {
  const signedPayload = `${timestamp}.${rawBody.toString("utf8")}`;
  return crypto.createHmac("sha256", secret).update(signedPayload).digest("hex");
}

function timingSafeCompare(expected: string, actual: string): boolean {
  const expectedBuffer = Buffer.from(expected, "utf8");
  const actualBuffer = Buffer.from(actual, "utf8");

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

function assertFreshTimestamp(timestamp: string): void {
  const eventTime = Number.parseInt(timestamp, 10);
  if (Number.isNaN(eventTime)) {
    throw new UnauthorizedError("Invalid webhook timestamp");
  }

  const now = Math.floor(Date.now() / 1000);
  const age = Math.abs(now - eventTime);

  if (age > env.webhookToleranceSeconds) {
    throw new UnauthorizedError("Webhook timestamp outside tolerance window");
  }
}

export function verifyPaymongoWebhookSignature(
  rawBody: Buffer,
  signatureHeader: string | undefined,
): PaymongoWebhookPayload {
  if (!signatureHeader) {
    throw new UnauthorizedError("Missing PayMongo signature header");
  }

  const { timestamp, testSignature, liveSignature } = parseSignatureHeader(signatureHeader);
  assertFreshTimestamp(timestamp);

  const comparisonSignature = liveSignature !== "" ? liveSignature : testSignature;
  if (comparisonSignature === "") {
    throw new UnauthorizedError("No signature present in PayMongo header");
  }

  const expectedSignature = computeSignature(
    timestamp,
    rawBody,
    env.paymongoWebhookSecret,
  );

  if (!timingSafeCompare(expectedSignature, comparisonSignature)) {
    throw new UnauthorizedError("PayMongo webhook signature verification failed");
  }

  let payload: PaymongoWebhookPayload;
  try {
    payload = JSON.parse(rawBody.toString("utf8")) as PaymongoWebhookPayload;
  } catch {
    throw new UnauthorizedError("Invalid webhook payload");
  }

  return payload;
}
