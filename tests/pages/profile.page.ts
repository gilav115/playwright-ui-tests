import { expect, Locator, Page } from "@playwright/test";
import { NavigablePage } from "./contracts/navigable.page";
import { ArticlePreview } from "../components/article-preview.component";

/** A user's own profile, at /profile/{username}. */
export class MyProfilePage extends NavigablePage<[username: string]> {
  readonly myPostsTab: Locator;
  readonly articlePreview: ArticlePreview;

  constructor(page: Page) {
    super(page);

    this.myPostsTab = page.getByRole("link", { name: "My Posts" });
    this.articlePreview = new ArticlePreview(page);
  }

  protected buildPath(username: string): string {
    return `/profile/${username}`;
  }

  protected async verifyElements(): Promise<void> {
    await expect(this.myPostsTab, "My Posts tab is not visible").toBeVisible();

    await this.articlePreview.expectSettled();
  }
}
