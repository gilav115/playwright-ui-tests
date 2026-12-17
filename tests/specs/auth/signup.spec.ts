import { test, expect } from "../../fixtures/base.fixture";
import { SignUpPage } from "../../pages/signup.page";
import { HomePage } from "../../pages/home.page";

/** The fields a registration form collects. */
type Field = "username" | "email" | "password";

/** Which parts of an identity are already taken. */
type Conflict = "email" | "username" | "email and username";

test.describe("Sign Up", () => {
  let signUpPage: SignUpPage;

  test.beforeEach(async ({ page }) => {
    signUpPage = new SignUpPage(page);

    await test.step("Navigate to registration page", async () => {
      await signUpPage.navigate();
    });
  });

  test.describe("User Registration", () => {
    test("should register a new account and leave the user signed in", async ({
      page,
      newUser,
    }) => {
      await test.step("Submit a valid registration form", async () => {
        await signUpPage.signUp(newUser);
      });

      await test.step("The app signs the new user straight in", async () => {
        const homePage = new HomePage(page);
        await homePage.verifyIsLoaded();
        await homePage.navbar.expectUserSignedInState();
      });
    });
  });

  test.describe("Form Validation", () => {
    const incompleteCases: { field: Field; description: string }[] = [
      { field: "username", description: "missing username" },
      { field: "email", description: "missing email" },
      { field: "password", description: "missing password" },
    ];

    for (const { field, description } of incompleteCases) {
      test(`should prevent registration when ${description}`, async ({
        newUser,
      }) => {
        await signUpPage.fillForm({ ...newUser, [field]: "" });

        await expect(
          signUpPage.signUpButton,
          `sign up button should stay disabled when ${description}`,
        ).toBeDisabled();
      });
    }

    test("should reject a malformed email", async ({ newUser }) => {
      await test.step("Submit a complete form with a malformed email", async () => {
        await signUpPage.fillForm({ ...newUser, email: "not-an-email" });
        await signUpPage.signUpClick();
      });

      await test.step("The form reports the invalid email", async () => {
        await expect(
          signUpPage.invalidEmailMessage,
          "invalid email error missing",
        ).toBeVisible();

        await signUpPage.verifyIsLoaded();
      });
    });
  });

  test.describe("Registration Constraints", () => {
    const scenarios: {
      conflict: Conflict;
      unique: { email: boolean; username: boolean };
    }[] = [
      { conflict: "email", unique: { email: false, username: true } },
      { conflict: "username", unique: { email: true, username: false } },
      {
        conflict: "email and username",
        unique: { email: false, username: false },
      },
    ];

    for (const { conflict, unique } of scenarios) {
      test(`should handle existing ${conflict} conflict`, async ({
        newUser,
        api,
      }) => {
        await test.step("Seed a user that already owns the identity", async () => {
          const seededUser = { ...newUser };

          if (unique.email) {
            seededUser.email = `other_${newUser.email}`;
          }
          if (unique.username) {
            seededUser.username = `other_${newUser.username}`;
          }

          const response = await api.register(seededUser);
          await expect(response, "Create user via API failed").toBeOK();
        });

        await test.step(`Register again with the existing ${conflict}`, async () => {
          await signUpPage.fillForm(newUser);
          await signUpPage.signUpClick();

          await expect(
            signUpPage.emailAlreadyExists,
            `email conflict error should ${unique.email ? "not " : ""}appear`,
          ).toBeVisible({ visible: !unique.email });

          await expect(
            signUpPage.usernameAlreadyExists,
            `username conflict error should ${
              unique.username ? "not " : ""
            }appear`,
          ).toBeVisible({ visible: !unique.username });
        });

        await test.step("The account was not created", async () => {
          await signUpPage.verifyIsLoaded();
          await signUpPage.navbar.expectUserSignedOutState();
        });
      });
    }
  });
});
