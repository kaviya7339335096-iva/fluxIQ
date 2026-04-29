import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Clock, Newspaper, ArrowRight, RefreshCw } from 'lucide-react';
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

export function TechNews() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = async (isManual = false) => {
    if (isManual) setLoading(true);
    try {
      const response = await fetch('/api/news');
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      setArticles(data.articles?.slice(0, 6) || []);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch tech news:", err);
      // Don't show error if we already have articles (silent failure on auto-refresh)
      if (articles.length === 0) {
        setError("Failed to load tech news. The system will retry automatically.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();

    // Auto-refresh every 5 minutes
    const interval = setInterval(fetchNews, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
        <p className="text-neutral-500 font-medium animate-pulse">Fetching latest tech insights...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full p-8 rounded-3xl bg-red-500/5 border border-red-500/20 text-center">
        <p className="text-red-400 font-medium">{error}</p>
        <p className="text-neutral-500 text-sm mt-2">Find your key at <a href="https://newsapi.org" target="_blank" rel="noreferrer" className="underline text-neutral-400">newsapi.org</a></p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 mt-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 rounded-xl">
            <Newspaper className="text-amber-500 w-6 h-6" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            TechCrunch <span className="text-amber-500">Intelligence</span>
          </h2>
        </div>
        <div className="flex items-center gap-6">
          <button 
            onClick={() => fetchNews(true)}
            disabled={loading}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-500 hover:text-amber-500 hover:border-amber-500/30 transition-all group disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 transition-transform group-active:rotate-180 ${loading ? 'animate-spin text-amber-500' : ''}`} />
          </button>
          <Link 
            to="/news" 
            className="hidden md:flex items-center gap-2 text-xs font-bold text-neutral-500 hover:text-amber-500 transition-colors uppercase tracking-widest"
          >
            View All Feed <ArrowRight size={14} />
          </Link>
          <Link 
            to="/news"
            className="px-4 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 text-[10px] font-bold text-neutral-500 uppercase tracking-widest hover:border-amber-500/50 hover:text-amber-500 transition-all"
          >
            Live Feed
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            whileHover={{ 
              scale: 1.02, 
              boxShadow: "0 0 30px rgba(245,158,11,0.15)",
              borderColor: "rgba(245,158,11,0.3)"
            }}
            className="group relative bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/50 rounded-[2rem] overflow-hidden flex flex-col transition-all duration-300"
          >
            {/* Image Section */}
            <div className="relative h-48 overflow-hidden">
              <img 
                src={article.urlToImage || "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80"} 
                alt={article.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent opacity-60" />
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 bg-amber-500 text-black text-[10px] font-black uppercase tracking-wider rounded-lg">
                  {article.source.name}
                </span>
              </div>
            </div>

            {/* Content Section */}
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2 mb-3 text-neutral-500 text-[10px] font-bold uppercase tracking-tight">
                <Clock size={12} />
                {new Date(article.publishedAt).toLocaleDateString(undefined, { 
                  month: 'short', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}
              </div>

              <h3 className="text-lg font-bold text-white mb-3 line-clamp-2 leading-tight group-hover:text-amber-400 transition-colors">
                {article.title}
              </h3>

              <p className="text-neutral-400 text-sm line-clamp-3 mb-6 leading-relaxed">
                {article.description || "No description available for this breakthrough tech report."}
              </p>

              <div className="mt-auto pt-4 border-t border-zinc-800/50">
                <a 
                  href={article.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between group/link"
                >
                  <span className="text-xs font-bold text-amber-500 group-hover/link:translate-x-1 transition-transform inline-flex items-center gap-2">
                    Read Report
                    <ExternalLink size={12} />
                  </span>
                </a>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
