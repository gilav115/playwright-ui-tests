import { test, expect } from "../../fixtures/base.fixture";
import { HomePage } from "../../pages/home.page";
import { seedSession } from "../../utils/session.util";

test.describe("Follow", () => {
  test("should display a followed user's articles in the personal feed", async ({
    page,
    api,
    userFactory,
    articleFactory,
  }) => {
    const author = userFactory(1);
    const follower = userFactory(2);
    const article = articleFactory.create();

    await test.step("an author publishes an article", async () => {
      await api.authenticate(author);
      await api.createArticle(article);
    });

    await test.step("a second user signs in and follows the author", async () => {
      const token = await api.authenticate(follower);
      await seedSession(page, token);

      const follow = await api.follow(author.username);
      await expect(
        follow,
        `Could not follow ${author.username} through the API`,
      ).toBeOK();
    });

    const homePage = new HomePage(page);

    await test.step("the article shows up in the personal feed", async () => {
      await homePage.navigate();
      await homePage.myFeed.click();
      await homePage.articlePreview.validate(article);
    });
  });
});
