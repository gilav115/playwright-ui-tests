import { randomUUID } from "node:crypto";

// randomUUID, not Math.random: that is seeded per process and guarantees
// nothing across parallel workers.
export function uniqueString(length: number = 8): string {
  return randomUUID().replace(/-/g, "").slice(0, length);
}
