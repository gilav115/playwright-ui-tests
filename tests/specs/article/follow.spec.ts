import { test, expect } from "../../fixtures/base.fixture";
import { HomePage } from "../../pages/home.page";
import { seedSession } from "../../utils/session.util";

test.describe("Follow", () => {
  test("should show only followed authors in the personal feed", async ({
    page,
    api,
    userFactory,
    articleFactory,
  }) => {
    const followedAuthor = userFactory(1);
    const otherAuthor = userFactory(2);
    const follower = userFactory(3);
    const followedArticle = articleFactory.create();
    const otherArticle = articleFactory.create();

    await test.step("two authors each publish an article", async () => {
      await api.authenticate(followedAuthor);
      await api.createArticle(followedArticle);

      await api.authenticate(otherAuthor);
      await api.createArticle(otherArticle);
    });

    await test.step("a third user follows only the first author", async () => {
      const token = await api.authenticate(follower);
      await seedSession(page, token);

      const follow = await api.follow(followedAuthor.username);
      await expect(
        follow,
        `Could not follow ${followedAuthor.username} through the API`,
      ).toBeOK();
    });

    const homePage = new HomePage(page);

    await test.step("the personal feed carries only the followed author", async () => {
      await homePage.navigate();
      await homePage.openMyFeed();
      await homePage.articlePreview.validate(followedArticle);
      await homePage.articlePreview.expectArticleAbsent(otherArticle);
    });
  });
});
