import React from 'react';
import { FeedConfig } from '../types';
import { Settings, X, Check } from 'lucide-react';

interface FeedManagerProps {
  feeds: FeedConfig[];
  onToggleFeed: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const FeedManager: React.FC<FeedManagerProps> = ({ feeds, onToggleFeed, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center space-x-2">
            <Settings className="text-slate-500" size={20} />
            <h2 className="text-lg font-semibold text-slate-800">Customize Feed</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-200 text-slate-500 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 space-y-3">
          <p className="text-sm text-slate-500 mb-4">
            Select the news sources you want to see in your dashboard.
          </p>
          
          <div className="space-y-2">
            {feeds.map(feed => (
              <label 
                key={feed.id} 
                className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                  feed.enabled 
                    ? 'border-brand-100 bg-brand-50' 
                    : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${feed.color}`}>
                    {feed.logoShort}
                  </div>
                  <span className={`font-medium ${feed.enabled ? 'text-slate-900' : 'text-slate-500'}`}>
                    {feed.name}
                  </span>
                </div>
                
                <div 
                  className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors ${
                    feed.enabled 
                      ? 'bg-brand-500 border-brand-500' 
                      : 'border-slate-300'
                  }`}
                  onClick={(e) => {
                     // Prevent double triggering if wrapped in label, but here we used div logic inside label
                  }}
                >
                  <input 
                    type="checkbox" 
                    className="hidden"
                    checked={feed.enabled}
                    onChange={() => onToggleFeed(feed.id)}
                  />
                  {feed.enabled && <Check size={14} className="text-white" />}
                </div>
              </label>
            ))}
          </div>
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
