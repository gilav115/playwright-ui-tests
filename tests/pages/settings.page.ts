import { expect, Locator, Page } from "@playwright/test";
import { NavigablePage } from "./contracts/navigable.page";
import { storedToken } from "../utils/session.util";

/** Account settings, at /settings. Only signing out is modelled. */
export class SettingsPage extends NavigablePage {
  readonly updateButton: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);

    this.updateButton = page.getByRole("button", { name: "Update Settings" });
    this.logoutButton = page.getByRole("button", { name: /logout/i });
  }

  protected buildPath(): string {
    return "/settings";
  }

  protected async verifyElements(): Promise<void> {
    await expect(
      this.updateButton,
      "Settings form is not visible",
    ).toBeVisible();
  }

  /** Signs out and asserts the navbar and the stored token agree. */
  async logout(): Promise<void> {
    await this.logoutButton.click();
    await this.navbar.expectUserSignedOutState();

    await expect
      .poll(() => storedToken(this.page), {
        message: "the session token was left in local storage",
      })
      .toBeNull();
  }
}
