import { test as base, request } from "@playwright/test";
import { createUserCredentials } from "../utils/user.factory";
import { UserCredentials } from "../types/user.types";
import { ConduitApi } from "./api.fixtures";
import { env } from "../../config/env";
import { ArticleFactory } from "../utils/article.factory";
import { ArticleComment } from "../types/comment.types";

type Fixtures = {
  /** A unique user for this test, not yet registered. */
  newUser: UserCredentials;
  /** REST client for putting the app into a known state. */
  api: ConduitApi;
  articleFactory: ArticleFactory;
  /** Builds extra users when one test needs several. */
  userFactory: (suffix: number) => UserCredentials;
  commentFactory: (body: string) => ArticleComment;
};

/**
 * Every fixture here is lazy: nothing is created, and no request is made,
 * unless a test actually asks for it.
 */
export const test = base.extend<Fixtures>({
  newUser: async ({}, use, testInfo) => {
    await use(createUserCredentials(testInfo.workerIndex));
  },

  api: async ({}, use) => {
    const context = await request.newContext({ baseURL: env.apiUrl });

    await use(new ConduitApi(context));

    await context.dispose();
  },

  articleFactory: async ({}, use) => {
    await use(new ArticleFactory());
  },

  /**
   * Usage: `const second = userFactory(2);`
   *
   * The suffix keeps users unique across a single test, the worker index keeps
   * them unique across parallel workers.
   */
  userFactory: async ({}, use) => {
    await use(createUserCredentials);
  },

  /** Usage: `const comment = commentFactory("well said");` */
  commentFactory: async ({}, use) => {
    await use((body: string): ArticleComment => ({ comment: { body } }));
  },
});

export { expect } from "@playwright/test";
