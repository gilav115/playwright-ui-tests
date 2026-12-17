import { Page } from "@playwright/test";

/** The key the Conduit frontend stores its auth token under. */
export const TOKEN_KEY = "jwtToken";

/** Writes the token into local storage before the app boots. */
export async function seedSession(page: Page, token: string): Promise<void> {
  await page.addInitScript(
    ([key, value]: [string, string]) => {
      window.localStorage.setItem(key, value);
    },
    [TOKEN_KEY, token] as [string, string],
  );
}

/** Reads the stored token, or null when there is none. */
export async function storedToken(page: Page): Promise<string | null> {
  return page.evaluate(
    (key: string) => window.localStorage.getItem(key),
    TOKEN_KEY,
  );
}
