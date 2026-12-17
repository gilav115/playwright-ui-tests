import { randomUUID } from "node:crypto";

/** A random string of `length` hex characters. */
export function uniqueString(length: number = 8): string {
  return randomUUID().replace(/-/g, "").slice(0, length);
}
