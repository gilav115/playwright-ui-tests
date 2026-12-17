import { Article } from "../types/article.types";
import { uniqueString } from "./random.util";

export class ArticleFactory {
  /** Article content with one id shared across every field. */
  create({ tags }: { tags: number } = { tags: 0 }): Article {
    const id = uniqueString(12);

    return {
      title: `Article ${id}`,
      description: `About ${id}`,
      body: `Content ${id}`,
      tagList: Array.from({ length: tags }, () => uniqueString(6)),
    };
  }
}
