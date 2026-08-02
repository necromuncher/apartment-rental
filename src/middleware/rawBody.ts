import type { Request } from "express";

export interface RawBodyRequest extends Request {
  rawBody: Buffer;
}

export function isRawBodyRequest(req: Request): req is RawBodyRequest {
  return Buffer.isBuffer((req as RawBodyRequest).rawBody);
}

export function getRawBody(req: Request): Buffer {
  if (isRawBodyRequest(req)) {
    return req.rawBody;
  }

  if (Buffer.isBuffer(req.body)) {
    return req.body;
  }

  throw new Error("Raw request body is unavailable for webhook verification");
}
