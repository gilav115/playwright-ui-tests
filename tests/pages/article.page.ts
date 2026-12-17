import { expect, Locator, Page } from "@playwright/test";
import { NavigablePage } from "./contracts/navigable.page";
import { ArticleComment } from "../types/comment.types";

/** A published article, at /article/{slug}. */
export class ArticlePage extends NavigablePage<[slug: string]> {
  readonly title: Locator;
  readonly body: Locator;
  readonly commentInput: Locator;
  readonly postCommentButton: Locator;
  readonly editArticleLink: Locator;
  readonly deleteArticleButton: Locator;

  constructor(page: Page) {
    super(page);

    // The banner and the footer each render a copy of the article controls.
    const banner = page.locator(".banner");

    this.title = banner.getByRole("heading");
    this.body = page.locator(".article-content");
    this.commentInput = page.getByRole("textbox", {
      name: "Write a comment...",
    });
    this.postCommentButton = page.getByRole("button", {
      name: "Post Comment",
    });
    this.editArticleLink = banner.getByRole("link", { name: "Edit Article" });
    this.deleteArticleButton = banner.getByRole("button", {
      name: "Delete Article",
    });
  }

  protected buildPath(slug: string): string {
    return `/article/${slug}`;
  }

  protected async verifyElements(): Promise<void> {
    await expect(this.title, "article title is not visible").not.toBeEmpty();

    await expect(this.body, "article body is not visible").toBeVisible();
  }

  /** Asserts the rendered title and body match what was published. */
  async expectContent(article: { title: string; body: string }): Promise<void> {
    await expect(this.title, "rendered title does not match").toHaveText(
      article.title,
    );

    await expect(this.body, "rendered body does not match").toContainText(
      article.body,
    );
  }

  async editArticleClick() {
    await this.editArticleLink.click();
  }

  /** Deletes the article and waits for the redirect the app does on success. */
  async deleteArticle(): Promise<void> {
    const deleted = this.page.waitForResponse(
      (response) =>
        response.request().method() === "DELETE" &&
        /\/articles\//.test(response.url()),
    );

    await this.deleteArticleButton.click();

    const response = await deleted;
    expect(response.status(), "the delete request failed").toBeLessThan(400);

    await expect(this.page, "the app did not return to the home page").toHaveURL(
      "/",
    );
  }

  async writeComment(comment: ArticleComment) {
    await this.commentInput.fill(comment.comment.body);
    await this.postCommentButton.click();
  }

  async deleteComment(comment: ArticleComment) {
    await this.page
      .locator(".card")
      .filter({ hasText: comment.comment.body })
      .locator(".ion-trash-a")
      .click();
  }

  private comment(comment: ArticleComment): Locator {
    return this.page.getByText(comment.comment.body, { exact: true });
  }

  async expectCommentPresent(comment: ArticleComment) {
    await expect(this.comment(comment), "comment is not visible").toHaveCount(
      1,
    );
  }

  async expectCommentAbsent(comment: ArticleComment) {
    await expect(this.comment(comment), "comment is still visible").toHaveCount(
      0,
    );
  }
}
