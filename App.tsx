import React, { useEffect, useState, useCallback } from 'react';
import { Newspaper, RefreshCw, SlidersHorizontal, ArrowUp } from 'lucide-react';
import { INITIAL_FEEDS, REFRESH_INTERVAL_MS } from './constants';
import { FeedConfig, Article } from './types';
import { fetchAllFeeds } from './services/rssService';
import { ArticleCard } from './components/ArticleCard';
import { FeedManager } from './components/FeedManager';

const App: React.FC = () => {
  const [feeds, setFeeds] = useState<FeedConfig[]>(INITIAL_FEEDS);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Load user preference from local storage if available
  useEffect(() => {
    const savedFeeds = localStorage.getItem('newsFeedsPreference');
    if (savedFeeds) {
      try {
        const parsed = JSON.parse(savedFeeds);
        // Merge with initial to ensure structure updates don't break
        const merged = INITIAL_FEEDS.map(initFeed => {
          const saved = parsed.find((p: FeedConfig) => p.id === initFeed.id);
          return saved ? { ...initFeed, enabled: saved.enabled } : initFeed;
        });
        setFeeds(merged);
      } catch (e) {
        console.error("Failed to parse saved feeds", e);
      }
    }
  }, []);

  // Save preference
  useEffect(() => {
    localStorage.setItem('newsFeedsPreference', JSON.stringify(feeds));
  }, [feeds]);

  // Fetch logic
  const loadNews = useCallback(async () => {
    setLoading(true);
    const fetchedArticles = await fetchAllFeeds(feeds);
    setArticles(fetchedArticles);
    setLastUpdated(new Date());
    setLoading(false);
  }, [feeds]);

  // Initial load and interval
  useEffect(() => {
    loadNews();
    const intervalId = setInterval(loadNews, REFRESH_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [loadNews]);

  // Scroll handler
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleFeed = (id: string) => {
    setFeeds(prev => prev.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={scrollToTop}>
              <div className="bg-brand-600 p-2 rounded-lg text-white shadow-brand">
                <Newspaper size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">India NewsPulse</h1>
                <p className="text-xs text-slate-500 hidden sm:block">Live Aggregate Dashboard</p>
              </div>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-xs text-slate-500 font-medium">Auto-refresh on</span>
                <span className="text-[10px] text-slate-400">
                  Updated: {lastUpdated ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) : '--:--'}
                </span>
              </div>
              
              <button 
                onClick={loadNews}
                disabled={loading}
                className={`p-2 rounded-full hover:bg-slate-100 text-slate-600 transition-all ${loading ? 'animate-spin text-brand-600' : ''}`}
                title="Refresh now"
              >
                <RefreshCw size={20} />
              </button>

              <button 
                onClick={() => setIsSettingsOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
              >
                <SlidersHorizontal size={16} />
                <span className="hidden sm:inline">Customize</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Loading State */}
        {loading && articles.length === 0 && (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
             {[...Array(20)].map((_, i) => (
               <div key={i} className="bg-white rounded-lg shadow-sm border border-slate-100 p-4 h-32 animate-pulse flex flex-col justify-between">
                 <div className="flex justify-between mb-2">
                    <div className="h-5 bg-slate-200 rounded w-16"></div>
                    <div className="h-4 bg-slate-200 rounded w-12"></div>
                 </div>
                 <div className="space-y-2">
                   <div className="h-4 bg-slate-200 rounded w-full"></div>
                   <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                 </div>
               </div>
             ))}
           </div>
        )}

        {/* Empty State */}
        {!loading && articles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-slate-100 p-6 rounded-full mb-4">
              <Newspaper size={48} className="text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">No articles found</h3>
            <p className="text-slate-500 max-w-md mx-auto mb-6">
              It seems all feeds are disabled or we couldn't fetch data. Try enabling more sources in the settings.
            </p>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg shadow-sm transition-colors"
            >
              Manage Feeds
            </button>
          </div>
        )}

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">
            Aggregating news from HT, Zee, Dainik Bhaskar, India Today, and TOI.
          </p>
          <p className="text-slate-400 text-xs mt-2">
            © {new Date().getFullYear()} India NewsPulse. Content property of respective owners.
          </p>
        </div>
      </footer>

      {/* Modals & Overlays */}
      <FeedManager 
        feeds={feeds}
        onToggleFeed={toggleFeed}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Scroll to top */}
      <button 
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 p-3 bg-slate-900 text-white rounded-full shadow-lg hover:bg-slate-800 transition-all transform duration-300 ${showScrollTop ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}
        aria-label="Scroll to top"
      >
        <ArrowUp size={20} />
      </button>

    </div>
  );
};

export default App;