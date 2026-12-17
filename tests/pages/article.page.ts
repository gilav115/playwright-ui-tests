import { expect, Locator, Page } from "@playwright/test";
import { NavigablePage } from "./contracts/navigable.page";
import { ArticleComment } from "../types/comment.types";

/** A published article, at /article/{slug}. The slug comes from the API. */
export class ArticlePage extends NavigablePage {
  readonly loading: Locator;
  readonly commentInput: Locator;
  readonly postCommentButton: Locator;
  readonly editArticleLink: Locator;
  readonly deleteArticleButton: Locator;

  constructor(page: Page) {
    super(page);

    this.loading = page.getByText("Loading article...");
    this.commentInput = page.getByRole("textbox", {
      name: "Write a comment...",
    });
    this.postCommentButton = page.getByRole("button", {
      name: "Post Comment",
    });
    this.editArticleLink = page
      .getByRole("link", { name: "Edit Article" })
      .first();
    this.deleteArticleButton = page
      .getByRole("button", { name: "Delete Article" })
      .first();
  }

  protected buildPath(...args: string[]): string {
    const [slug] = args;

    if (!slug) {
      throw new TypeError("slug is required to build the article path");
    }

    return `/article/${slug}`;
  }

  async verifyElements(): Promise<void> {
    await expect(
      this.navbar.home,
      "Navigation bar is not visible",
    ).toBeVisible();

    await expect(this.loading, "loading article message stuck").toBeHidden();
  }

  async editArticleClick() {
    await this.editArticleLink.click();
  }

  async deleteArticleClick() {
    await this.deleteArticleButton.click();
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

  async expectCommentPresence(comment: ArticleComment, present: boolean) {
    const element = this.page.getByText(comment.comment.body, { exact: true });
    present
      ? await expect(element, "comment is not visible").toHaveCount(1)
      : await expect(element, "comment is not hidden").toHaveCount(0);
  }
}
