import { Locator, Page, expect } from "@playwright/test";
import { Article } from "../types/article.types";

export class ArticlePreview {
  readonly noArticleMessage: Locator;
  private readonly settled: Locator;

  constructor(private readonly page: Page) {
    this.noArticleMessage = page.getByText("No articles are here... yet.");

    // A loaded list shows either previews or the empty-list message.
    this.settled = page
      .locator(".article-preview")
      .first()
      .or(this.noArticleMessage);
  }

  /** Waits for the list to finish loading, whether or not it has articles. */
  async expectSettled() {
    await expect(this.settled, "the article list did not load").toBeVisible();
  }

  getArticlePreview(article: Article): Locator {
    return this.page
      .locator(".article-preview")
      .filter({ has: this.page.getByRole("heading", { name: article.title }) });
  }

  articleLink(title: string) {
    return this.page.getByRole("heading", { name: title });
  }

  async goToArticle(title: string) {
    await this.articleLink(title).click();
  }

  /** Checks the title, description, Read more link and tags of one preview. */
  async validate(article: Article) {
    const articlePreview = this.getArticlePreview(article);

    await expect(
      articlePreview.locator("h1"),
      `article ${article.title} should appear in the list`,
    ).toHaveText(article.title);

    await expect(
      articlePreview.locator("p"),
      "article about should appear",
    ).toContainText(article.description);

    await expect(
      articlePreview.getByText("Read more..."),
      "link to article content should appear",
    ).toBeVisible();

    const tags = articlePreview.locator(".tag-list li");

    await expect(
      tags,
      "displayed tags should match article configuration",
    ).toHaveCount(article.tagList.length);

    for (const tag of article.tagList) {
      const match = tags.filter({ hasText: tag });
      await expect(
        match,
        `displayed tags did not include expected tag ${tag}`,
      ).toBeVisible();
    }
  }

  /** Waits for the list to load, so absence is never asserted against a blank page. */
  async expectArticleAbsent(article: Article) {
    await this.expectSettled();

    await expect(
      this.getArticlePreview(article),
      `article ${article.title} should be absent`,
    ).toHaveCount(0);
  }

  async expectNoArticles() {
    await expect(
      this.noArticleMessage,
      "no articles message did not appear",
    ).toBeVisible();
  }
}
