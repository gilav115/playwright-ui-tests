export type Article = {
  title: string;
  description: string;
  body: string;
  tagList: string[];
};

/** An article as the backend stores it, with its generated slug. */
export type PublishedArticle = Article & {
  slug: string;
};
