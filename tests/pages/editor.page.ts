import { expect, Locator, Page } from "@playwright/test";
import { NavigablePage } from "./contracts/navigable.page";
import { Article } from "../types/article.types";

/**
 * The article editor, used both for new articles and for edits.
 *
 * A successful publish redirects to the article's own page, so that redirect
 * is what the publish methods wait on.
 */
export class EditorPage extends NavigablePage {
  readonly heading: Locator;
  readonly titleInput: Locator;
  readonly aboutInput: Locator;
  readonly contentInput: Locator;
  readonly tagsInput: Locator;
  readonly publishButton: Locator;
  readonly tagPills: Locator;
  readonly removeTagButtons: Locator;

  constructor(page: Page) {
    super(page);

    this.heading = page.getByRole("heading", { name: "Article editor" });
    this.titleInput = page.getByRole("textbox", { name: "Article Title" });
    this.aboutInput = page.getByRole("textbox", {
      name: "What's this article about?",
    });
    this.contentInput = page.getByRole("textbox", {
      name: "Write your article (in",
    });
    this.tagsInput = page.getByRole("textbox", { name: "Enter tags" });
    this.publishButton = page.getByRole("button", { name: "Publish Article" });
    this.tagPills = page.locator(".tag-list .tag-pill");
    this.removeTagButtons = page.locator(".tag-pill .ion-close-round");
  }

  protected buildPath(): string {
    return "/editor";
  }

  async verifyElements(): Promise<void> {
    await expect(this.titleInput, "Editor form is not visible").toBeVisible();
  }

  async fillArticleForm(article: Article, clearExistingTags: boolean) {
    if (clearExistingTags) {
      await this.clearTags();
    }

    await this.titleInput.fill(article.title);
    await this.aboutInput.fill(article.description);
    await this.contentInput.fill(article.body);

    for (const tag of article.tagList) {
      await this.tagsInput.fill(tag);
      await this.tagsInput.press("Enter");
    }

    if (article.tagList.length > 0) {
      await expect(
        this.tagPills,
        "every tag entered should appear as a pill",
      ).toHaveCount(article.tagList.length);
    }
  }

  /**
   * Publish a fresh article and wait for the redirect to its page.
   * @param article the article to publish
   */
  async publishArticle(article: Article): Promise<void> {
    await this.fillArticleForm(article, false);
    await this.submit();
  }

  /**
   * Replaces the content of the article currently open in the editor,
   * including its tags.
   * @param article the replacement content
   */
  async editArticle(article: Article): Promise<void> {
    await expect(
      this.titleInput,
      "editor should be prefilled with the existing article",
    ).not.toHaveValue("");

    await this.fillArticleForm(article, true);
    await this.submit();
  }

  private async submit(): Promise<void> {
    await expect(
      this.publishButton,
      "publish button not enabled on valid input",
    ).toBeEnabled();

    await this.publishButton.click();

    await this.page.waitForURL(/\/article\//, { timeout: 15000 });
  }

  async clearTags() {
    while ((await this.removeTagButtons.count()) > 0) {
      await this.removeTagButtons.first().click();
    }
  }
}
