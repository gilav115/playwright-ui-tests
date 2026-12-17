import { expect, Locator, Page } from "@playwright/test";
import { NavigablePage } from "./contracts/navigable.page";
import { UserCredentials } from "../types/user.types";

export class SignUpPage extends NavigablePage {
  protected buildPath(): string {
    return "/register";
  }

  readonly username: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly signUpButton: Locator;
  readonly usernameAlreadyExists: Locator;
  readonly emailAlreadyExists: Locator;
  readonly invalidEmailMessage: Locator;

  constructor(page: Page) {
    super(page);

    this.username = page.getByPlaceholder("Username");
    this.email = page.getByPlaceholder("Email");
    this.password = page.getByPlaceholder("Password");
    this.signUpButton = page.getByRole("button", { name: "Sign up" });
    this.usernameAlreadyExists = page.getByText(
      "username has already been taken",
    );
    this.emailAlreadyExists = page.getByText(
      "email has already been taken",
    );
    this.invalidEmailMessage = page.getByText("email is invalid");
  }

  protected async verifyElements(): Promise<void> {
    await expect(this.username, "username field is not visible").toBeVisible();
    await expect(this.email, "email field is not visible").toBeVisible();
    await expect(this.password, "password field is not visible").toBeVisible();
    await expect(
      this.signUpButton,
      "sign up button is not visible",
    ).toBeVisible();
  }

  /** Fills the form without submitting it. */
  async fillForm(credentials: UserCredentials) {
    await this.username.fill(credentials.username);
    await this.email.fill(credentials.email);
    await this.password.fill(credentials.password);
  }

  async signUpClick() {
    await this.signUpButton.click();
  }

  /** Registers and lands signed in. */
  async signUp(credentials: UserCredentials): Promise<void> {
    await this.fillForm(credentials);
    await expect(
      this.signUpButton,
      "SignUp button should be enabled for valid credentials",
    ).toBeEnabled();
    await this.signUpClick();
  }
}
