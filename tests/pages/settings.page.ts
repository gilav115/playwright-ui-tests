import { expect, Locator, Page } from "@playwright/test";
import { NavigablePage } from "./contracts/navigable.page";

/**
 * The account settings page, reached at /settings.
 *
 * Only the parts the tests need are modelled: signing out.
 */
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

  async verifyElements(): Promise<void> {
    await expect(
      this.updateButton,
      "Settings form is not visible",
    ).toBeVisible();
  }

  /** Signs out and waits for the app to drop the session. */
  async logout(): Promise<void> {
    await this.logoutButton.click();
    await this.navbar.expectUserSignedOutState();
  }
}
