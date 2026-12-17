import { randomUUID } from "node:crypto";

/**
 * A short random string, unique per call.
 *
 * Backed by randomUUID rather than Math.random: with fullyParallel on, several
 * workers generate identities at the same moment, and Math.random is seeded
 * per process with no collision guarantee across them.
 */
export function uniqueString(length: number = 8): string {
  return randomUUID().replace(/-/g, "").slice(0, length);
}
