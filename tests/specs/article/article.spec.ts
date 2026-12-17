import { test } from "../../fixtures/base.fixture";
import { HomePage } from "../../pages/home.page";
import { EditorPage } from "../../pages/editor.page";
import { MyProfilePage } from "../../pages/profile.page";
import { ArticlePage } from "../../pages/article.page";
import { seedSession } from "../../utils/session.util";

test.describe("Article", () => {
  let editorPage: EditorPage;
  let myProfilePage: MyProfilePage;
  let articlePage: ArticlePage;
  let homePage: HomePage;

  test.beforeEach(async ({ page, newUser, api }) => {
    await test.step("Sign in a fresh user via the API", async () => {
      const token = await api.authenticate(newUser);
      await seedSession(page, token);
    });

    homePage = new HomePage(page);
    myProfilePage = new MyProfilePage(page);
    editorPage = new EditorPage(page);
    articlePage = new ArticlePage(page);
  });

  test("should allow to write an article when a user is signed in", async ({
    newUser,
    articleFactory,
  }) => {
    const article = articleFactory.create();

    await test.step("publish an article through the editor", async () => {
      await editorPage.navigate();
      await editorPage.publishArticle(article);
    });

    await test.step("the article appears on the author's profile", async () => {
      await articlePage.navbar.goToProfile(newUser.username);
      await myProfilePage.verifyIsLoaded(newUser.username);
      await myProfilePage.articlePreview.validate(article);
    });
  });

  test("should allow to edit an article", async ({
    newUser,
    articleFactory,
    api,
  }) => {
    const article = articleFactory.create();
    const published = await api.createArticle(article);

    await test.step("open the article from the author's profile", async () => {
      await myProfilePage.navigate(newUser.username);
      await myProfilePage.articlePreview.goToArticle(article.title);
      await articlePage.verifyIsLoaded(published.slug);
    });

    const replacement = articleFactory.create(2);

    await test.step("replace its content", async () => {
      await articlePage.editArticleClick();
      await editorPage.editArticle(replacement);
    });

    await test.step("the profile shows the new content", async () => {
      await myProfilePage.navigate(newUser.username);
      await myProfilePage.articlePreview.validate(replacement);
    });
  });

  test("should allow to delete an article", async ({
    newUser,
    articleFactory,
    api,
  }) => {
    const article = articleFactory.create();
    const published = await api.createArticle(article);

    await test.step("delete it from the article page", async () => {
      await articlePage.navigate(published.slug);
      await articlePage.deleteArticleClick();
    });

    await test.step("it is gone from the home feed", async () => {
      await homePage.verifyIsLoaded();
      await homePage.articlePreview.expectArticlePresence(article, false);
    });

    await test.step("it is gone from the author's profile", async () => {
      await homePage.navbar.goToProfile(newUser.username);
      await myProfilePage.verifyIsLoaded(newUser.username);
      await myProfilePage.articlePreview.expectArticlePresence(article, false);
      await myProfilePage.articlePreview.expectNoArticles();
    });
  });
});

