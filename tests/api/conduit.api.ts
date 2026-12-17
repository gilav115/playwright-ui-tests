import { APIRequestContext, APIResponse, expect } from "@playwright/test";
import { UserCredentials } from "../types/user.types";
import { Article, PublishedArticle } from "../types/article.types";
import { ArticleComment } from "../types/comment.types";

/**
 * Client over the Conduit REST API, used to reach a known state without driving
 * the UI. Raw methods return the response. authenticate and createArticle
 * assert success and unwrap the body.
 */
export class ConduitApi {
  private token?: string;

  constructor(private readonly request: APIRequestContext) {}

  private setToken(token: string) {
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
  private async signIn(user: UserCredentials): Promise<APIResponse> {
    return this.request.post("users/login", {
      data: { user: { email: user.email, password: user.password } },
    });
  }

  /** POST /articles, publishes an article as the signed in user. */
  private async publishArticle(article: Article): Promise<APIResponse> {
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

  /** Registers, signs in, keeps the token, and returns it for seeding. */
  async authenticate(user: UserCredentials): Promise<string> {
    const registered = await this.register(user);
    await expect(registered, `Could not register ${user.username}`).toBeOK();

    const signedIn = await this.signIn(user);
    await expect(signedIn, `Could not sign in ${user.username}`).toBeOK();

    const { user: body } = await signedIn.json();
    this.setToken(body.token);

    return body.token;
  }

  /** Publishes and returns the stored article, including the backend slug. */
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
