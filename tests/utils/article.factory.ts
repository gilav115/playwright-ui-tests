import { Article } from "../types/article.types";
import { uniqueString } from "./random.util";

export class ArticleFactory {
  /**
   * Creates unique article content.
   *
   * Every field carries the same random id, so a failure screenshot shows at a
   * glance which article a test was looking at.
   *
   * @param tagsCount how many tags to generate
   * @returns a unique article
   */
  create(tagsCount: number = 0): Article {
    const id = uniqueString(12);

    return {
      title: `Article ${id}`,
      description: `About ${id}`,
      body: `Content ${id}`,
      tagList: Array.from({ length: tagsCount }, () => uniqueString(6)),
    };
  }
}
