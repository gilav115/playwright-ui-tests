import { APIRequestContext, APIResponse, expect } from "@playwright/test";
import { UserCredentials } from "../types/user.types";
import { Article, PublishedArticle } from "../types/article.types";
import { ArticleComment } from "../types/comment.types";

/**
 * Thin client over the Conduit REST API.
 *
 * Tests use it to put the application into a known state without driving the
 * UI. The raw methods return the response so negative cases can assert on
 * status codes; the convenience methods assert success and unwrap the body.
 */
export class ConduitApi {
  private token?: string;

  constructor(private readonly request: APIRequestContext) {}

  setToken(token: string) {
    this.token = token;
  }

  private authHeader(): Record<string, string> {
    if (!this.token) {
      throw new Error(
        "No auth token set. Call authenticate() before an authenticated call.",
      );
    }

    return { Authorization: `Token ${this.token}` };
  }

  /** POST /users, creates an account. */
  async register(user: UserCredentials): Promise<APIResponse> {
    return this.request.post("users", { data: { user } });
  }

  /** POST /users/login, exchanges credentials for a token. */
  async signIn(user: UserCredentials): Promise<APIResponse> {
    return this.request.post("users/login", {
      data: { user: { email: user.email, password: user.password } },
    });
  }

  /** POST /articles, publishes an article as the signed in user. */
  async publishArticle(article: Article): Promise<APIResponse> {
    return this.request.post("articles", {
      data: { article },
      headers: this.authHeader(),
    });
  }

  /** POST /profiles/{username}/follow, as the signed in user. */
  async follow(username: string): Promise<APIResponse> {
    return this.request.post(`profiles/${username}/follow`, {
      headers: this.authHeader(),
    });
  }

  /** POST /articles/{slug}/comments, as the signed in user. */
  async commentOnArticle(
    slug: string,
    comment: ArticleComment,
  ): Promise<APIResponse> {
    return this.request.post(`articles/${slug}/comments`, {
      data: comment,
      headers: this.authHeader(),
    });
  }

  /**
   * Registers the user, signs them in, and keeps the token for later calls.
   * @returns the auth token, for seeding the browser session
   */
  async authenticate(user: UserCredentials): Promise<string> {
    const registered = await this.register(user);
    await expect(registered, `Could not register ${user.username}`).toBeOK();

    const signedIn = await this.signIn(user);
    await expect(signedIn, `Could not sign in ${user.username}`).toBeOK();

    const { user: body } = await signedIn.json();
    this.setToken(body.token);

    return body.token;
  }

  /**
   * Publishes an article and returns it as stored, including the slug the
   * backend generated. The slug cannot be derived from the title.
   */
  async createArticle(article: Article): Promise<PublishedArticle> {
    const response = await this.publishArticle(article);
    await expect(
      response,
      `Could not publish article ${article.title}`,
    ).toBeOK();

    const { article: created } = await response.json();

    return created;
  }
}
