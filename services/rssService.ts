import { Article, FeedConfig } from '../types';
import { ARTICLES_PER_FEED } from '../constants';

const PROXIES = [
  'https://api.allorigins.win/raw?url=',
  'https://api.codetabs.com/v1/proxy?quest=',
  'https://corsproxy.io/?',
];

const RSS2JSON_ENDPOINT = 'https://api.rss2json.com/v1/api.json?rss_url=';

export const fetchFeedArticles = async (feed: FeedConfig): Promise<Article[]> => {
  if (!feed.enabled) return [];

  // Strategy 1: Try fetching XML via Proxies
  // We try multiple proxies because news sites often block specific proxy IPs
  for (const proxy of PROXIES) {
    try {
      const url = `${proxy}${encodeURIComponent(feed.url)}`;
      const response = await fetch(url);
      
      if (!response.ok) continue;
      
      const text = await response.text();
      
      // Critical Check: Many proxies return HTML error pages (Cloudflare, etc.) 
      // instead of the XML feed when blocked. parsing this as XML throws errors.
      if (text.trim().toLowerCase().startsWith('<!doctype html') || 
          text.trim().toLowerCase().startsWith('<html')) {
        continue;
      }

      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(text, "text/xml");
      const parseError = xmlDoc.querySelector("parsererror");
      
      if (parseError) continue;

      const items = Array.from(xmlDoc.querySelectorAll("item"));
      
      if (items.length === 0) continue;

      return items.slice(0, ARTICLES_PER_FEED).map((item) => {
        const title = item.querySelector("title")?.textContent || "No Title";
        const link = item.querySelector("link")?.textContent || "#";
        const pubDateStr = item.querySelector("pubDate")?.textContent;
        const pubDate = pubDateStr ? new Date(pubDateStr) : new Date();

        // Clean up title (remove CDATA if present)
        const cleanTitle = title
            .replace(/<!\[CDATA\[/g, '')
            .replace(/\]\]>/g, '')
            .trim();

        return {
          id: `${feed.id}-${link}`, // composite ID
          title: cleanTitle,
          link,
          pubDate,
          sourceId: feed.id,
          sourceName: feed.name,
          sourceColor: feed.color
        };
      });

    } catch (e) {
      // Silent fail to next proxy
      // console.warn(`Proxy ${proxy} failed for ${feed.name}`);
    }
  }

  // Strategy 2: Fallback to RSS2JSON service
  // This is highly reliable for strict feeds (like India Today/HT) as it parses server-side.
  try {
    const response = await fetch(`${RSS2JSON_ENDPOINT}${encodeURIComponent(feed.url)}`);
    const data = await response.json();

    if (data.status === 'ok' && Array.isArray(data.items)) {
      return data.items.slice(0, ARTICLES_PER_FEED).map((item: any) => ({
        id: `${feed.id}-${item.link}`,
        title: item.title,
        link: item.link,
        // rss2json returns dates like "2024-03-20 14:30:00" which works in new Date()
        pubDate: new Date(item.pubDate), 
        sourceId: feed.id,
        sourceName: feed.name,
        sourceColor: feed.color
      }));
    }
  } catch (e) {
    console.error(`All strategies failed for ${feed.name}`, e);
  }

  return [];
};

export const fetchAllFeeds = async (feeds: FeedConfig[]): Promise<Article[]> => {
  const promises = feeds.map(feed => fetchFeedArticles(feed));
  const results = await Promise.all(promises);
  // Flatten array and sort by date descending
  return results.flat().sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
};