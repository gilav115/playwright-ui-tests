import { test, expect } from "../../fixtures/base.fixture";
import { SignInPage } from "../../pages/signin.page";
import { uniqueString } from "../../utils/random.util";

/** The fields a sign in form collects. */
type Field = "email" | "password";

test.describe("Sign In", () => {
  let signInPage: SignInPage;

  test.describe("Auth", () => {
    test.beforeEach(async ({ page, newUser, api }) => {
      await test.step("Create the account through the API", async () => {
        const response = await api.register(newUser);
        await expect(response, "Create user via API failed").toBeOK();
      });

      signInPage = new SignInPage(page);

      await test.step("Navigate to sign in page", async () => {
        await signInPage.navigate();
      });
    });

    test("should sign in successfully when valid credentials", async ({
      newUser,
    }) => {
      await test.step("Sign in", async () => {
        await signInPage.signIn(newUser);
      });

      await test.step("The navbar shows the signed in state", async () => {
        await signInPage.expectUserSignedIn();
      });
    });

    const wrongCredentialCases: { field: Field }[] = [
      { field: "email" },
      { field: "password" },
    ];

    for (const { field } of wrongCredentialCases) {
      test(`should reject sign in with incorrect ${field}`, async ({
        page,
        newUser,
      }) => {
        const credentials = {
          ...newUser,
          email:
            field === "email"
              ? `${uniqueString()}@example.com`
              : newUser.email,
          password: field === "password" ? uniqueString() : newUser.password,
        };

        await signInPage.fillCredentials(credentials);

        const loginCall = page.waitForResponse(
          (response) =>
            response.url().includes("/users/login") &&
            response.request().method() === "POST",
        );

        await signInPage.signInButton.click();

        await test.step("The API refuses the credentials", async () => {
          const response = await loginCall;
          expect(
            response.status(),
            `sign in with an incorrect ${field} should be refused`,
          ).toBe(403);
        });

        await test.step("The form reports the failure", async () => {
          await expect(
            signInPage.invalidCredentialsMessage,
            `error message should appear for an incorrect ${field}`,
          ).toBeVisible();
        });
      });
    }
  });

  test.describe("Form Validation", () => {
    test.beforeEach(async ({ page }) => {
      signInPage = new SignInPage(page);

      await test.step("Navigate to sign in page", async () => {
        await signInPage.navigate();
      });
    });

    test("should start with the submit button disabled", async () => {
      await expect(
        signInPage.signInButton,
        "sign in button should be disabled on an empty form",
      ).toBeDisabled();
    });

    const incompleteCases: { field: Field }[] = [
      { field: "email" },
      { field: "password" },
    ];

    for (const { field } of incompleteCases) {
      test(`should prevent sign in when missing ${field}`, async ({
        newUser,
      }) => {
        await signInPage.fillCredentials({ ...newUser, [field]: "" });

        await expect(
          signInPage.signInButton,
          `sign in button should stay disabled when missing ${field}`,
        ).toBeDisabled();
      });
    }

    test("should reject a malformed email", async ({ newUser }) => {
      await signInPage.fillCredentials({ ...newUser, email: "not-an-email" });
      await signInPage.signInButton.click();

      await expect(
        signInPage.invalidCredentialsMessage,
        "malformed email should be refused",
      ).toBeVisible();

      await signInPage.verifyIsLoaded();
    });
  });
});
