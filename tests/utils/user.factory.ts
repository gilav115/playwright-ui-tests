import { UserCredentials } from "../types/user.types";
import { uniqueString } from "./random.util";

/** An unregistered identity. `suffix` labels identities within one test. */
export function createUserCredentials(suffix: number): UserCredentials {
  const username = `${uniqueString()}${suffix}`;

  return {
    username,
    email: `${username}@example.com`,
    password: `${username}Aa1!`,
  };
}
