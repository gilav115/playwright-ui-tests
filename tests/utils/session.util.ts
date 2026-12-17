import { Page } from "@playwright/test";

// Signs a test in before the app boots. The storage key lives here so specs and
// page objects never touch it.
export async function seedSession(page: Page, token: string): Promise<void> {
  await page.addInitScript((value: string) => {
    window.localStorage.setItem("jwtToken", value);
  }, token);
}
