import { expect, Locator, Page } from "@playwright/test";
import { NavigablePage } from "./contracts/navigable.page";
import { ArticlePreview } from "../components/article-preview.component";

export class HomePage extends NavigablePage {
  readonly myFeed: Locator;
  readonly activeFeed: Locator;
  readonly articlePreview: ArticlePreview;

  constructor(page: Page) {
    super(page);

    const feedTabs = page.locator(".feed-toggle");

    // The feed tabs are anchors without href, so they carry no link role.
    this.myFeed = feedTabs.getByText("Your Feed");
    this.activeFeed = feedTabs.locator(".nav-link.active");
    this.articlePreview = new ArticlePreview(page);
  }

  protected buildPath(): string {
    return "/";
  }

  protected async verifyElements(): Promise<void> {
    await expect(
      this.myFeed,
      "Your Feed tab is not visible on the home page",
    ).toBeVisible();

    await this.articlePreview.expectSettled();
  }

  /** Opens Your Feed and asserts it is the tab now selected. */
  async openMyFeed() {
    await this.myFeed.click();

    await expect(
      this.activeFeed.filter({ hasText: "Your Feed" }),
      "Your Feed is not the selected tab",
    ).toBeVisible();

    await this.articlePreview.expectSettled();
  }
}
