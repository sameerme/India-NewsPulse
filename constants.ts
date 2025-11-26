import { FeedConfig } from './types';

export const INITIAL_FEEDS: FeedConfig[] = [
  {
    id: 'ht',
    name: 'Hindustan Times',
    url: 'https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml',
    enabled: true,
    color: 'bg-blue-600',
    logoShort: 'HT'
  },
  {
    id: 'zee',
    name: 'Zee News',
    url: 'https://zeenews.india.com/rss/india-national-news.xml',
    enabled: true,
    color: 'bg-yellow-500',
    logoShort: 'ZEE'
  },
  {
    id: 'db',
    name: 'Dainik Bhaskar',
    url: 'https://www.bhaskar.com/rss-v1--category-3998.xml',
    enabled: true,
    color: 'bg-orange-600',
    logoShort: 'DB'
  },
  {
    id: 'it',
    name: 'India Today',
    url: 'https://www.indiatoday.in/rss/home',
    enabled: true,
    color: 'bg-red-600',
    logoShort: 'IT'
  },
  {
    id: 'toi',
    name: 'Times of India',
    url: 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms',
    enabled: true,
    color: 'bg-black',
    logoShort: 'TOI'
  }
];

export const REFRESH_INTERVAL_MS = 60000; // 1 minute
export const ARTICLES_PER_FEED = 10;
