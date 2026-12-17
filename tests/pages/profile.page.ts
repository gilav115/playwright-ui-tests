import { expect, Locator, Page } from "@playwright/test";
import { NavigablePage } from "./contracts/navigable.page";
import { ArticlePreview } from "../components/article-preview.component";

/**
 * A user's own profile, reached at /profile/{username}.
 */
export class MyProfilePage extends NavigablePage {
  readonly myPostsTab: Locator;
  readonly favoritedPostsTab: Locator;
  readonly articlePreview: ArticlePreview;

  constructor(page: Page) {
    super(page);

    this.myPostsTab = page.getByRole("link", { name: "My Posts" });
    this.favoritedPostsTab = page.getByRole("link", {
      name: "Favorited Posts",
    });
    this.articlePreview = new ArticlePreview(page);
  }

  protected buildPath(...args: string[]): string {
    const [username] = args;

    if (!username) {
      throw new TypeError("username is required to build the profile path");
    }

    return `/profile/${username}`;
  }

  async verifyElements(): Promise<void> {
    await expect(this.myPostsTab, "My Posts tab is not visible").toBeVisible();

    await expect(
      this.articlePreview.loadingArticlesMessage,
      "loading articles state stuck",
    ).toBeHidden();
  }
}
