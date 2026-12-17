import { expect } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * A page that can be reached directly by its own URL.
 *
 * Both the route and the "am I actually here" check live here, so no test
 * needs to know how a path is built.
 */
export abstract class NavigablePage extends BasePage {
  /** The path this page lives at, relative to baseURL. */
  protected abstract buildPath(...args: string[]): string;

  public async navigate(...args: string[]): Promise<void> {
    await this.page.goto(this.buildPath(...args));
    await this.verifyIsLoaded(...args);
  }

  /**
   * Verified by URL first, then by content.
   *
   * The URL is compared in full rather than by substring, so a page cannot
   * pass the check just by appearing somewhere inside the address.
   */
  public async verifyIsLoaded(...args: string[]): Promise<void> {
    const path = this.buildPath(...args);

    await expect(
      this.page,
      `${this.constructor.name} should be on ${path}`,
    ).toHaveURL(path);

    await this.verifyElements();
  }
}
