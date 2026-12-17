import { UserCredentials } from "../types/user.types";
import { uniqueString } from "./random.util";

// suffix separates identities built within one test, usually the worker index.
// The password trailer only satisfies a mixed case, digit and symbol policy.
export function createUserCredentials(suffix: number): UserCredentials {
  const username = `${uniqueString()}${suffix}`;

  return {
    username,
    email: `${username}@example.com`,
    password: `${username}Aa1!`,
  };
}
