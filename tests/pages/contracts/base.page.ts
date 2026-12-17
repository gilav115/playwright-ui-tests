import { Page } from "@playwright/test";
import { Navbar } from "../../components/navbar.component";

/** For a page with no URL of its own. Anything else extends NavigablePage. */
export abstract class BasePage {
  readonly navbar: Navbar;

  constructor(protected readonly page: Page) {
    this.navbar = new Navbar(page);
  }

  /** Asserts the elements that prove this page is loaded. */
  protected abstract verifyElements(): Promise<void>;
}
