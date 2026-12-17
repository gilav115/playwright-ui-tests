import { Page } from "@playwright/test";

/**
 * Puts an auth token into the browser session before the app boots, so a test
 * can start signed in without driving the sign in form.
 *
 * The storage key is the application's own, and is kept here so specs and page
 * objects never need to know it.
 */
export async function seedSession(page: Page, token: string): Promise<void> {
  await page.addInitScript((value: string) => {
    window.localStorage.setItem("jwtToken", value);
  }, token);
}
