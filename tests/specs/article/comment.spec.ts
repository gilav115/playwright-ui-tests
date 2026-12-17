import { test, expect } from "../../fixtures/base.fixture";
import { ArticlePage } from "../../pages/article.page";
import { UserCredentials } from "../../types/user.types";
import { PublishedArticle } from "../../types/article.types";
import { uniqueString } from "../../utils/random.util";
import { seedSession } from "../../utils/session.util";

test.describe("Comment", () => {
  let articlePage: ArticlePage;

  let author: UserCredentials;
  let commenter: UserCredentials;
  let article: PublishedArticle;

  test.beforeEach(async ({ page, userFactory, articleFactory, api }) => {
    await test.step("another user publishes an article", async () => {
      author = userFactory(1);
      await api.authenticate(author);
      article = await api.createArticle(articleFactory.create());
    });

    await test.step("the user under test signs in", async () => {
      commenter = userFactory(2);
      const token = await api.authenticate(commenter);
      await seedSession(page, token);
    });

    articlePage = new ArticlePage(page);
  });

  test("should allow to comment on an article", async ({ commentFactory }) => {
    const comment = commentFactory(`this is a comment ${uniqueString()}`);

    await test.step("leave a comment", async () => {
      await articlePage.navigate(article.slug);
      await articlePage.writeComment(comment);
      await articlePage.expectCommentPresent(comment);
    });

    await test.step("it survives a reload, so the server stored it", async () => {
      await articlePage.navigate(article.slug);
      await articlePage.expectCommentPresent(comment);
    });
  });

  test("should allow to delete own comment", async ({
    api,
    commentFactory,
  }) => {
    const comment = commentFactory(`this is a comment ${uniqueString()}`);

    await test.step("leave a comment through the API", async () => {
      const posted = await api.commentOnArticle(article.slug, comment);
      await expect(posted, "Could not comment through the API").toBeOK();
    });

    await test.step("delete it from the article page", async () => {
      await articlePage.navigate(article.slug);
      await articlePage.expectCommentPresent(comment);
      await articlePage.deleteComment(comment);
      await articlePage.expectCommentAbsent(comment);
    });

    await test.step("it stays gone after a reload", async () => {
      await articlePage.navigate(article.slug);
      await articlePage.expectCommentAbsent(comment);
    });
  });
});
