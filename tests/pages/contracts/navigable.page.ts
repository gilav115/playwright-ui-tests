import { expect } from "@playwright/test";
import { BasePage } from "./base.page";

/** A page reached by its own URL. The route lives here, not in the tests. */
export abstract class NavigablePage extends BasePage {
  /** The path this page lives at, relative to baseURL. */
  protected abstract buildPath(...args: string[]): string;

  public async navigate(...args: string[]): Promise<void> {
    await this.page.goto(this.buildPath(...args));
    await this.verifyIsLoaded(...args);
  }

  /** URL first, in full rather than by substring, then content. */
  public async verifyIsLoaded(...args: string[]): Promise<void> {
    const path = this.buildPath(...args);

    await expect(
      this.page,
      `${this.constructor.name} should be on ${path}`,
    ).toHaveURL(path);

    await this.verifyElements();
  }
}
