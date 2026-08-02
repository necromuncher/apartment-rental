import { BadRequestError } from "./errors";

export function getRouteParam(params: Record<string, string | string[]>, key: string): string {
  const value = params[key];
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  throw new BadRequestError(`${key} is required`);
}
