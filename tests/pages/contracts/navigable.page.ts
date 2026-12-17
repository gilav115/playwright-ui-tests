import { expect } from "@playwright/test";
import { BasePage } from "./base.page";

/**
 * A page reached by its own URL.
 *
 * PathArgs is the tuple its route needs, so a page with no segments takes no
 * arguments and /article/{slug} takes exactly one.
 */
export abstract class NavigablePage<
  PathArgs extends unknown[] = [],
> extends BasePage {
  protected abstract buildPath(...args: PathArgs): string;

  async navigate(...args: PathArgs): Promise<void> {
    await this.page.goto(this.buildPath(...args));
    await this.verifyIsLoaded(...args);
  }

  /** Asserts the full URL, then the page's own elements. */
  async verifyIsLoaded(...args: PathArgs): Promise<void> {
    const path = this.buildPath(...args);

    await expect(
      this.page,
      `${this.constructor.name} should be on ${path}`,
    ).toHaveURL(path);

    await this.verifyElements();
  }
}
