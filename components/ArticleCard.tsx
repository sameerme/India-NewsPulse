import React from 'react';
import { Article } from '../types';
import { ExternalLink, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ArticleCardProps {
  article: Article;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article }) => {
  // Helper to safely format date
  const getTimeAgo = (date: Date) => {
    try {
      return formatDistanceToNow(date, { addSuffix: true });
    } catch (e) {
      return 'Recently';
    }
  };

  return (
    <a 
      href={article.link} 
      target="_blank" 
      rel="noopener noreferrer"
      className="group flex flex-col justify-between bg-white rounded-lg shadow-sm border border-slate-200 p-4 hover:shadow-md hover:border-brand-300 transition-all duration-200 h-full"
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded text-white ${article.sourceColor} bg-opacity-90`}>
            {article.sourceName}
          </span>
          <div className="flex items-center text-slate-400 text-xs">
            <Clock size={10} className="mr-1" />
            <span className="whitespace-nowrap">{getTimeAgo(article.pubDate)}</span>
          </div>
        </div>

        <h3 className="text-base font-medium text-slate-800 leading-snug group-hover:text-brand-700 transition-colors line-clamp-3">
          {article.title}
        </h3>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-end">
         <span className="text-xs font-semibold text-slate-400 group-hover:text-brand-600 flex items-center transition-colors">
            Read <ExternalLink size={10} className="ml-1" />
         </span>
      </div>
    </a>
  );
};