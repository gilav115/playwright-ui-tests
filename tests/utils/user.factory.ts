import { UserCredentials } from "../types/user.types";
import { uniqueString } from "./random.util";

/**
 * Generates a unique, unregistered identity for test isolation.
 *
 * Every field is derived from one random id, so there is no literal secret in
 * the repository and nothing for a reader to mistake for a real account. The
 * trailing characters only exist to satisfy a mixed case, digit and symbol
 * policy.
 *
 * @param suffix distinguishes identities within one test, usually the worker index
 * @returns a unique identity
 */
export function createUserCredentials(suffix: number): UserCredentials {
  const username = `${uniqueString()}${suffix}`;

  return {
    username,
    email: `${username}@example.com`,
    password: `${username}Aa1!`,
  };
}
