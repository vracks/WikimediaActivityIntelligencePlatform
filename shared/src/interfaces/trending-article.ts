export interface TrendingArticle {
  title: string;
  wiki: string;
  wikiLanguage: string;
  edits1m: number;
  edits5m: number;
  score: number;
  topEditors: string[];
  lastEditTimestamp: number;
  url: string;
}

export interface TrendingUpdate {
  timestamp: number;
  articles: TrendingArticle[];
}
