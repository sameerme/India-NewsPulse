export interface FeedConfig {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  color: string;
  logoShort: string;
}

export interface Article {
  id: string;
  title: string;
  link: string;
  description?: string;
  pubDate: Date;
  sourceId: string;
  sourceName: string;
  sourceColor: string;
  imageUrl?: string;
}

export type SortOrder = 'newest' | 'oldest';