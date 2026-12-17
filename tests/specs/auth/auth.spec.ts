import { test } from "../../fixtures/base.fixture";
import { SignUpPage } from "../../pages/signup.page";
import { SignInPage } from "../../pages/signin.page";
import { SettingsPage } from "../../pages/settings.page";
import { HomePage } from "../../pages/home.page";

// Register, sign out, sign back in. The halves are covered on their own in
// signup.spec.ts and signin.spec.ts; this catches the seams between them.
test.describe("Auth", () => {
  test("should let a newly registered user sign out and back in", async ({
    page,
    newUser,
  }) => {
    const signUpPage = new SignUpPage(page);
    const signInPage = new SignInPage(page);
    const settingsPage = new SettingsPage(page);
    const homePage = new HomePage(page);

    await test.step("register a new account", async () => {
      await signUpPage.navigate();
      await signUpPage.signUp(newUser);
    });

    await test.step("registration leaves the user signed in", async () => {
      await homePage.verifyIsLoaded();
      await homePage.navbar.expectUserSignedInState();
    });

    await test.step("sign out", async () => {
      await settingsPage.navigate();
      await settingsPage.logout();
    });

    await test.step("sign back in with the same credentials", async () => {
      await signInPage.navigate();
      await signInPage.signIn(newUser);
      await signInPage.expectUserSignedIn();
    });
  });
});
