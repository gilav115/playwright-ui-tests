import { Article } from "../types/article.types";
import { uniqueString } from "./random.util";

export class ArticleFactory {
  // Every field carries the same id, so a failure screenshot shows which
  // article the test was on.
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
