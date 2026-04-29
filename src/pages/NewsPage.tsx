import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Clock, Newspaper, ArrowLeft, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Article {
  title: string;
  description: string;
  url: string;
  urlToImage: string;
  publishedAt: string;
  source: {
    name: string;
  };
}

export default function NewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = async (isManual = false) => {
    if (isManual) setLoading(true); // Show loader only for manual refresh or initial load
    try {
      const response = await fetch('/api/news');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setArticles(data.articles || []);
    } catch (err) {
      setError('Failed to load full news feed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    const interval = setInterval(fetchNews, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white p-8 md:p-16">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="flex items-center justify-between">
          <Link to="/analytics" className="group flex items-center gap-2 text-neutral-500 hover:text-white transition-colors">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Back to Analytics</span>
          </Link>
          <div className="px-4 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 text-[10px] font-bold text-neutral-500 uppercase tracking-widest">
            Full Coverage Feed
          </div>
        </div>

        <header className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-amber-500/10 rounded-2xl">
                  <Newspaper className="text-amber-500 w-8 h-8" />
                </div>
                <h1 className="text-5xl font-black tracking-tight">
                  TechCrunch <span className="text-amber-500">Live</span>
                </h1>
              </div>
              <p className="text-neutral-400 text-xl max-w-2xl leading-relaxed">
                The definitive technical feed. Real-time insights from the frontier of innovation, refreshed every 5 minutes.
              </p>
            </div>
            
            <button 
              onClick={() => fetchNews(true)}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-zinc-900 border border-zinc-800 rounded-2xl text-sm font-bold text-neutral-400 hover:text-amber-500 hover:border-amber-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <RefreshCw className={`w-4 h-4 group-active:rotate-180 transition-transform ${loading ? 'animate-spin text-amber-500' : ''}`} />
              {loading ? 'Refreshing...' : 'Refresh Feed'}
            </button>
          </div>
        </header>

        {loading ? (
          <div className="py-20 flex flex-col items-center">
            <div className="w-16 h-16 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mb-4" />
            <p className="text-neutral-500 animate-pulse">Syncing with global news grid...</p>
          </div>
        ) : error ? (
          <div className="p-12 rounded-3xl bg-red-500/5 border border-red-500/20 text-center">
            <p className="text-red-400 text-lg font-bold">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-12">
            {articles.map((article, idx) => (
              <motion.article 
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group flex flex-col md:flex-row gap-8 bg-zinc-900/30 rounded-[2.5rem] p-8 border border-zinc-800/50 hover:border-amber-500/30 transition-all duration-500 overflow-hidden"
              >
                <div className="w-full md:w-1/3 aspect-video md:aspect-square rounded-[2rem] overflow-hidden">
                  <img 
                    src={article.urlToImage || "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80"} 
                    alt={article.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 bg-amber-500 text-black text-[10px] font-black uppercase tracking-wider rounded-lg">
                      {article.source.name}
                    </span>
                    <div className="flex items-center gap-1.5 text-neutral-500 text-[10px] font-bold uppercase">
                      <Clock size={12} />
                      {new Date(article.publishedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-4 leading-tight group-hover:text-amber-500 transition-colors">
                    {article.title}
                  </h2>
                  <p className="text-neutral-400 text-lg mb-8 leading-relaxed max-w-3xl">
                    {article.description}
                  </p>
                  <a 
                    href={article.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-amber-500 font-bold hover:gap-4 transition-all"
                  >
                    Examine Full Report <ExternalLink size={18} />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
