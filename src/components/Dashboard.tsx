'use client';

import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, Cell, ComposedChart, Area
} from 'recharts';
import { TrendingUp, TrendingDown, Target, Zap, AlertTriangle, Info, BrainCircuit, Rocket, Activity, CheckCircle2, Search, Lightbulb, Sparkles, FileUp, ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeSyllabus, AnalysisResult, aiSearch, AISearchResult } from '../services/geminiService';

import { SearchBar } from './SearchBar';

const CPICard = ({ title, value, subtext, icon: Icon, color }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    whileHover={{ y: -5, transition: { duration: 0.2 } }}
    className="bg-neutral-900/50 border border-white/10 p-6 rounded-2xl flex items-center gap-4 hover:border-white/20 transition-all shadow-lg hover:shadow-amber-500/5"
  >
    <div className={`p-3 rounded-xl bg-${color}-500/20 text-${color}-400`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-neutral-400 text-xs font-medium uppercase tracking-wider">{title}</p>
      <h3 className="text-2xl font-bold text-white">{value}</h3>
      <p className="text-neutral-500 text-[10px] mt-1">{subtext}</p>
    </div>
  </motion.div>
);

export function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Analysis States
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  // AI Search States
  const [searchingAI, setSearchingAI] = useState(false);
  const [aiSearchResult, setAiSearchResult] = useState<AISearchResult | null>(null);
  const [activeTrendData, setActiveTrendData] = useState<any[] | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/api/dashboard-data');
        if (!response.ok) throw new Error('Failed to fetch data');
        const json = await response.json();
        setData(json);
        setActiveTrendData(json.demandTrendData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const runAudit = async (imageBase64?: string) => {
    setAnalyzing(true);
    try {
      const result = await analyzeSyllabus(imageBase64);
      setAnalysisResult(result);
    } catch (err) {
      console.error("Audit failed", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      runAudit(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleAISearch = async (query: string) => {
    setSearchQuery(query.toLowerCase());
    if (!query) {
      setAiSearchResult(null);
      return;
    }
    
    setSearchingAI(true);
    try {
      const result = await aiSearch(query);
      setAiSearchResult(result);
      if (result.course_analytics?.performance_trend) {
        setActiveTrendData(result.course_analytics.performance_trend);
      }
    } catch (err) {
      console.error("AI Search failed", err);
    } finally {
      setSearchingAI(false);
    }
  };

  if (loading) return (
    <div className="w-full h-96 flex items-center justify-center">
      <div className="animate-spin size-8 border-4 border-amber-500 border-t-transparent rounded-full" />
    </div>
  );

  if (error) return (
    <div className="w-full p-8 bg-red-500/10 border border-red-500/20 rounded-3xl text-red-400">
      Error: {error}
    </div>
  );

  if (!data) return null;

  const { 
    demandTrendData, 
    obsolescenceData, 
    comparisonData, 
    heatmapData, 
    emergingSkills, 
    obsoleteSkills,
    kpis
  } = data;

  const filteredHeatmap = heatmapData.filter((item: any) => 
    item.skill.toLowerCase().includes(searchQuery)
  );

  const filteredEmerging = emergingSkills.filter((item: any) => 
    item.name.toLowerCase().includes(searchQuery)
  );

  const filteredObsolete = obsoleteSkills.filter((item: any) => 
    item.name.toLowerCase().includes(searchQuery)
  );

  return (
    <div id="analytics" className="w-full bg-transparent text-white relative">
      <div className="w-full">
        
        {/* Dashboard Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
              Skill <span className="text-amber-500">Analytics</span>
            </h2>
            <p className="text-neutral-400 max-w-2xl bg-white/5 border border-white/10 px-3 py-1 rounded-full inline-block text-sm">
              <BrainCircuit className="inline-block mr-2 size-4 text-purple-400" />
              Powered by <span className="text-purple-400 font-semibold italic">FutuFlux Engine</span>
            </p>
          </div>
          
          <div className="hidden md:flex flex-col items-end shrink-0">
            <span className="text-[10px] text-neutral-500 uppercase font-black tracking-widest leading-none">System Status</span>
            <span className="text-xs font-bold text-green-400 mt-1 tracking-tighter">ENGINE OPTIMIZED</span>
          </div>
        </div>

        {/* Global Search Interface */}
        <div className="mb-16 flex justify-center">
          <SearchBar onSearch={handleAISearch} />
        </div>

        {/* AI Intelligence Drawer (Results from search) */}
        <AnimatePresence>
          {(searchingAI || aiSearchResult) && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-12 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-transparent border border-white/10 rounded-3xl p-8 relative">
                <div className="absolute top-0 right-0 p-4">
                  <Sparkles className="text-amber-500 size-8 animate-pulse" />
                </div>
                
                {searchingAI ? (
                  <div className="py-12 flex flex-col items-center justify-center gap-4">
                    <div className="animate-spin size-10 border-4 border-amber-500 border-t-transparent rounded-full" />
                    <p className="text-amber-500 font-bold animate-pulse">FluxIQ Intelligence Engine processing...</p>
                  </div>
                ) : aiSearchResult && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                       <div className="flex items-center gap-3 mb-4">
                         <div className="p-2 bg-amber-500 text-black rounded-lg">
                           <Lightbulb size={20} />
                         </div>
                         <h3 className="text-xl font-bold tracking-tight">Intelligence Report: {aiSearchResult.query_type.replace('_', ' ')}</h3>
                       </div>
                       
                       {/* Course Analytics Visualization */}
                       {aiSearchResult.course_analytics && aiSearchResult.course_analytics.course_name && (
                         <div className="mb-8 p-6 bg-white/[0.03] border border-white/10 rounded-2xl">
                           <div className="flex justify-between items-start mb-6">
                             <div>
                               <h4 className="text-2xl font-black text-white italic tracking-tight">{aiSearchResult.course_analytics.course_name}</h4>
                               <p className="text-sm text-neutral-400">Demand Velocity Profile (2000-2026)</p>
                             </div>
                             <div className="text-right">
                               <div className="text-2xl font-black text-green-400">+{aiSearchResult.course_analytics.growth_rate_percent}%</div>
                               <p className="text-[10px] text-neutral-500 uppercase font-bold tracking-widest">Growth Forecast</p>
                             </div>
                           </div>
                           
                           <div className="h-48 w-full mb-6">
                             <ResponsiveContainer width="100%" height="100%">
                               <LineChart data={aiSearchResult.course_analytics.performance_trend}>
                                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                 <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fill: '#666', fontSize: 10}} />
                                 <YAxis hide />
                                 <Tooltip 
                                    contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                    itemStyle={{ color: '#f59e0b', fontSize: '10px' }}
                                     labelStyle={{ color: '#fff', fontWeight: 'bold', fontSize: '10px' }}
                                 />
                                 <Line 
                                   type="monotone" 
                                   dataKey="demand" 
                                   stroke="#f59e0b" 
                                   strokeWidth={4} 
                                   dot={{r: 6, fill: '#f59e0b', strokeWidth: 0}}
                                   activeDot={{r: 8, strokeWidth: 0}}
                                 />
                               </LineChart>
                             </ResponsiveContainer>
                           </div>

                           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                             <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                               <p className="text-[10px] text-neutral-500 uppercase font-black mb-1">Weightage</p>
                               <p className="text-lg font-bold text-white tracking-tighter">{aiSearchResult.course_analytics.course_weightage || aiSearchResult.course_analytics.course_details?.course_weightage}/10</p>
                             </div>
                             <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                               <p className="text-[10px] text-neutral-500 uppercase font-black mb-1">Market Trend</p>
                               <p className="text-[10px] font-medium text-neutral-300 leading-tight">{aiSearchResult.course_analytics.insights.trend_summary || aiSearchResult.course_analytics.insights.market_trend}</p>
                             </div>
                             <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                               <p className="text-[10px] text-neutral-500 uppercase font-black mb-1">Career Scope</p>
                               <p className="text-[10px] font-medium text-neutral-300 leading-tight">{aiSearchResult.course_analytics.insights.career_scope}</p>
                             </div>
                             <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                               <p className="text-[10px] text-neutral-500 uppercase font-black mb-1">Difficulty</p>
                               <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                 (aiSearchResult.course_analytics.insights.difficulty_level || aiSearchResult.course_analytics.course_details?.level) === 'High' || (aiSearchResult.course_analytics.insights.difficulty_level || aiSearchResult.course_analytics.course_details?.level) === 'Advanced' ? 'bg-red-500/20 text-red-400' :
                                 (aiSearchResult.course_analytics.insights.difficulty_level || aiSearchResult.course_analytics.course_details?.level) === 'Medium' || (aiSearchResult.course_analytics.insights.difficulty_level || aiSearchResult.course_analytics.course_details?.level) === 'Intermediate' ? 'bg-amber-500/20 text-amber-400' :
                                 'bg-green-500/20 text-green-400'
                               }`}>
                                 {aiSearchResult.course_analytics.insights.difficulty_level || aiSearchResult.course_analytics.course_details?.level}
                               </span>
                             </div>
                             {aiSearchResult.course_analytics.course_details && (
                               <>
                                 <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                                   <p className="text-[10px] text-neutral-500 uppercase font-black mb-1">Avg Salary</p>
                                   <p className="text-[10px] font-bold text-green-400">{aiSearchResult.course_analytics.course_details.average_salary}</p>
                                 </div>
                                 <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                                   <p className="text-[10px] text-neutral-500 uppercase font-black mb-1">Popularity</p>
                                   <p className="text-[10px] font-bold text-white tracking-widest">{aiSearchResult.course_analytics.course_details.popularity_score}%</p>
                                 </div>
                               </>
                             )}
                           </div>
                         </div>
                       )}

                       {/* Enriched Courses Results */}
                       {aiSearchResult.enriched_courses && aiSearchResult.enriched_courses.length > 0 && (
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                           {aiSearchResult.enriched_courses.map((course, idx) => (
                             <div key={idx} className="p-5 bg-white/[0.03] border border-white/10 rounded-2xl hover:border-amber-500/30 transition-all group">
                               <div className="flex justify-between items-start mb-3">
                                 <h5 className="font-bold text-white italic tracking-tight">{course.title}</h5>
                                 <div className="flex flex-col items-end">
                                    <span className="text-[10px] font-black text-amber-500">{course.trending_score}% TRENDING</span>
                                    <span className="text-[9px] text-neutral-500 uppercase font-bold">Weightage: {course.weightage}/10</span>
                                 </div>
                               </div>
                               <p className="text-xs text-neutral-400 mb-4 leading-relaxed line-clamp-2">
                                 {course.market_insight}
                               </p>
                               <div className="flex flex-wrap gap-1.5 mb-4">
                                 {course.skills.map(skill => (
                                   <span key={skill} className="px-2 py-0.5 bg-white/5 border border-white/5 rounded text-[9px] text-neutral-300 font-medium">
                                     {skill}
                                   </span>
                                 ))}
                               </div>
                               <div className="flex justify-between items-center bg-black/30 p-2 rounded-lg">
                                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                                    course.difficulty === 'Advanced' ? 'bg-red-500/20 text-red-400' :
                                    course.difficulty === 'Intermediate' ? 'bg-amber-500/20 text-amber-400' :
                                    'bg-green-500/20 text-green-400'
                                  }`}>
                                    {course.difficulty}
                                  </span>
                                  <button className="text-[9px] font-black text-white hover:text-amber-500 transition-colors uppercase tracking-widest">
                                    Analyze Course →
                                  </button>
                               </div>
                             </div>
                           ))}
                         </div>
                       )}

                       <div className="space-y-6">
                         {aiSearchResult.results.map((res, i) => (
                           <div key={i} className="group">
                             <p className="text-amber-500 text-[10px] font-black uppercase mb-1">{res.title}</p>
                             <p className="text-white text-lg font-medium leading-tight mb-2">{res.insight}</p>
                             <div className="text-neutral-400 text-sm p-4 bg-black/40 rounded-xl border border-white/5">
                               {res.data}
                             </div>
                           </div>
                         ))}
                       </div>
                    </div>

                    <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                      <h4 className="text-xs font-black uppercase text-neutral-500 mb-4 tracking-widest">Recommended Actions</h4>
                      <div className="space-y-3">
                        {aiSearchResult.suggestions.map((s, i) => (
                          <div key={i} className="flex gap-3 text-sm text-neutral-300 group cursor-pointer hover:text-amber-500 transition-colors">
                            <div className="mt-1 size-1.5 rounded-full bg-amber-500 shrink-0" />
                            <p>{s}</p>
                          </div>
                        ))}
                      </div>
                      <button 
                        onClick={() => { setAiSearchResult(null); setSearchQuery(""); }}
                        className="w-full mt-8 py-3 text-xs font-bold text-neutral-500 hover:text-white transition-colors"
                      >
                        Dismiss Analysis
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3. Skill Relevance Score / KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <CPICard 
            title="Overall Relevance Score" 
            value={kpis.relevanceScore} 
            subtext="Alignment vs Market Demand" 
            icon={Target} 
            color="amber" 
          />
          <CPICard 
            title="Avg Skill Gap" 
            value={kpis.avgSkillGap} 
            subtext="Educational deficiency" 
            icon={AlertTriangle} 
            color="amber" 
          />
          <CPICard 
            title="Fastest Trend" 
            value={kpis.fastestTrend} 
            subtext="+1,200% year-over-year" 
            icon={Zap} 
            color="amber" 
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          
          {/* 1. Skill Demand Trend (Line Chart) */}
          <div className="bg-neutral-950 border border-white/5 p-6 rounded-3xl shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity flex gap-2">
              {aiSearchResult?.course_analytics && (
                <button 
                  onClick={() => setActiveTrendData(demandTrendData)}
                  className="text-[10px] text-amber-500 hover:underline uppercase font-bold"
                >
                  Reset to General
                </button>
              )}
              <TrendingUp className="text-amber-500 size-6" />
            </div>
            <h3 className="text-lg font-bold mb-8 flex items-center gap-2">
              {aiSearchResult?.course_analytics?.course_name ? `${aiSearchResult.course_analytics.course_name} Demand Velocity` : 'Skill Demand Trend'}
              <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 rounded-full font-normal">
                {aiSearchResult?.course_analytics?.performance_trend ? '2000-2026' : '2021-2024'}
              </span>
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeTrendData || demandTrendData}>
                  <defs>
                    <linearGradient id="gradientLine" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis 
                    dataKey={aiSearchResult?.course_analytics?.performance_trend ? "year" : "name"} 
                    stroke="#555" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                    interval={0}
                  />
                  <YAxis stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '12px' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  {!aiSearchResult?.course_analytics?.performance_trend && <Legend iconType="circle" />}
                  
                  {aiSearchResult?.course_analytics?.performance_trend ? (
                    <Line 
                      type="monotone" 
                      dataKey="demand" 
                      stroke="#f59e0b" 
                      strokeWidth={4} 
                      dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }} 
                      activeDot={{ r: 6, fill: '#f59e0b', strokeWidth: 0 }} 
                      animationDuration={1500} 
                    />
                  ) : (
                    <>
                      <Line type="monotone" dataKey="python" stroke="#f59e0b" strokeWidth={3} dot={{ fill: '#f59e0b', r: 4 }} activeDot={{ r: 6 }} animationDuration={2000} />
                      <Line type="monotone" dataKey="ai_ml" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 4 }} animationDuration={2500} />
                      <Line type="monotone" dataKey="c" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" dot={false} animationDuration={3000} />
                      <Line type="monotone" dataKey="cloud" stroke="#06b6d4" strokeWidth={3} dot={{ fill: '#06b6d4', r: 4 }} animationDuration={2200} />
                    </>
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 2. Skill Obsolescence Chart (Bar Graph) */}
          <div className="bg-neutral-950 border border-white/5 p-6 rounded-3xl shadow-2xl relative overflow-hidden group">
            <h3 className="text-lg font-bold mb-8">Skill Obsolescence Analysis</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={obsolescenceData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke="#999" fontSize={12} axisLine={false} tickLine={false} width={100} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '12px' }}
                    cursor={{ fill: 'transparent' }}
                  />
                  <Bar dataKey="growth" radius={[0, 4, 4, 0]}>
                    {obsolescenceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.growth > 0 ? '#10b981' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex justify-between px-4">
              <p className="text-xs text-neutral-500">← Defunct</p>
              <p className="text-xs text-neutral-500">Hyper-growth →</p>
            </div>
          </div>

        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          
          {/* 3. Curriculum vs Market Comparison (Grouped Bar Chart) */}
          <div className="bg-neutral-950 border border-white/5 p-6 rounded-3xl shadow-2xl">
            <h3 className="text-lg font-bold mb-8">Curriculum vs Market Alignment</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} margin={{ bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey="name" stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '12px' }}
                  />
                  <Legend iconType="rect" verticalAlign="top" height={36}/>
                  <Bar dataKey="curriculum" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Curriculum Coverage" />
                  <Bar dataKey="market" fill="#eab308" radius={[4, 4, 0, 0]} name="Market Demand" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-4 text-xs text-neutral-500 italic text-center">
              * Significant gaps identified in <span className="text-amber-500">GenAI</span> and <span className="text-amber-500">C++</span> sectors.
            </p>
          </div>

          {/* 4. Skill Gap Analysis (Heatmap Simulation) */}
          <div className="bg-neutral-950 border border-white/5 p-6 rounded-3xl shadow-2xl">
            <h3 className="text-lg font-bold mb-6">Highly Trending Courses</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2 px-2 text-[10px] text-neutral-500 font-bold uppercase mb-2">
                <span>Skill Entity</span>
                <span>Market Demand</span>
                <span>Educational Density</span>
              </div>
              <div className="space-y-3">
                {filteredHeatmap.length > 0 ? filteredHeatmap.map((item: any) => (
                  <div key={item.skill} className="bg-white/[0.02] border border-white/5 p-4 rounded-xl flex items-center justify-between group hover:bg-white/[0.05] transition-all">
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{item.skill}</p>
                    </div>
                    <div className="flex-1 flex justify-center">
                      <span className={`text-[10px] px-2 py-1 rounded ${item.demand === 'High' ? 'bg-amber-500/20 text-amber-400' : 'bg-neutral-800 text-neutral-400'}`}>
                        {item.demand}
                      </span>
                    </div>
                    <div className="flex-1 flex justify-end">
                      <div className={`size-4 rounded-full shadow-[0_0_10px_currentcolor] ${
                        item.status === 'critical' ? 'bg-red-500 text-red-500' : 
                        item.status === 'at-risk' ? 'bg-orange-500 text-orange-500' : 
                        item.status === 'balanced' ? 'bg-green-500 text-green-500' : 'bg-amber-500 text-amber-500'
                      }`} title={item.status} />
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-10 text-neutral-500 text-sm italic">
                    No results for "{searchQuery}"
                  </div>
                )}
              </div>
              <div className="mt-8 flex flex-wrap gap-4 text-[10px] border-t border-white/5 pt-4">
                <div className="flex items-center gap-1"><div className="size-2 bg-red-500 rounded-full" /> High Demand / Low Coverage (Gap)</div>
                <div className="flex items-center gap-1"><div className="size-2 bg-green-500 rounded-full" /> Balanced</div>
                <div className="flex items-center gap-1"><div className="size-2 bg-amber-500 rounded-full" /> Over-taught / Low Demand</div>
              </div>
            </div>
          </div>

        </div>

        {/* Panels Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          
          {/* 6. Emerging Skills Panel */}
          <div className="bg-neutral-900 shadow-xl border border-white/5 rounded-3xl p-6">
            <h4 className="text-sm font-bold uppercase text-amber-400 flex items-center gap-2 mb-6">
              <Zap size={16} /> Emerging Opportunities
            </h4>
            <div className="space-y-4">
              {filteredEmerging.length > 0 ? filteredEmerging.map((skill: any) => (
                <div key={skill.name} className="flex items-center justify-between p-3 bg-white/[0.03] rounded-2xl border border-white/5 hover:border-amber-500/30 transition-all">
                  <div>
                    <p className="font-bold text-sm tracking-tight">{skill.name}</p>
                    <span className="text-[10px] text-amber-500 font-medium">{skill.type}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-400">{skill.growth}</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-6 text-neutral-600 text-xs italic">
                  No emerging data matches
                </div>
              )}
            </div>
          </div>

          {/* 7. Obsolete Skills Panel */}
          <div className="bg-neutral-900 shadow-xl border border-white/5 rounded-3xl p-6">
            <h4 className="text-sm font-bold uppercase text-red-400 flex items-center gap-2 mb-6">
              <TrashIcon size={16} /> Obsolete Risk Zone
            </h4>
            <div className="space-y-4">
              {filteredObsolete.length > 0 ? filteredObsolete.map((skill: any) => (
                <div key={skill.name} className="flex items-center justify-between p-3 bg-white/[0.03] rounded-2xl border border-white/5 hover:border-red-500/30 transition-all">
                  <div>
                    <p className="font-bold text-sm tracking-tight">{skill.name}</p>
                    <span className="text-[10px] text-red-500 font-medium">{skill.type}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-400">{skill.growth}</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-6 text-neutral-600 text-xs italic">
                  No risk data matches
                </div>
              )}
            </div>
          </div>

          {/* 8. AI Syllabus Audit Engine (Dynamic Gemini Integration) */}
          <div className="lg:col-span-1 min-h-[400px]">
            <AnimatePresence mode="wait">
              {!analysisResult ? (
                <motion.div 
                  key="audit-start"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full bg-gradient-to-br from-amber-600/20 to-purple-600/20 border-2 border-white/10 rounded-3xl p-8 relative flex flex-col items-center justify-center text-center group"
                >
                  <div className="absolute top-4 right-4 animate-spin-slow opacity-30">
                    <BrainCircuit className="text-amber-400 size-20" />
                  </div>
                  
                  <div className="p-4 bg-amber-500/10 rounded-full mb-6 group-hover:scale-110 transition-transform">
                    <Rocket className="text-amber-500 size-10" />
                  </div>
                  
                  <h4 className="text-2xl font-bold mb-4 tracking-tight">Industry Audit Engine</h4>
                  <p className="text-neutral-400 text-sm leading-relaxed mb-8 max-w-[240px]">
                    Analyze local syllabus against global demand trends using <span className="text-amber-500 font-bold">FluxIQ AI</span>.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                    <button 
                      onClick={() => runAudit()}
                      disabled={analyzing}
                      className="flex-1 py-4 bg-amber-500 text-black font-black rounded-2xl hover:bg-amber-400 transition-all flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(245,158,11,0.2)] disabled:opacity-50"
                    >
                      {analyzing ? (
                        <>
                          <div className="animate-spin size-4 border-2 border-black border-t-transparent rounded-full" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Activity size={18} />
                          Quick Audit
                        </>
                      )}
                    </button>
                    
                    <label className="flex-1 cursor-pointer">
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} disabled={analyzing} />
                      <div className="h-full py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center gap-3">
                        <FileUp size={18} />
                        Upload Syllabus
                      </div>
                    </label>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="audit-result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-full bg-neutral-900 border border-amber-500/30 rounded-3xl p-6 overflow-y-auto custom-scrollbar"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                       <CheckCircle2 className="text-green-500 size-5" />
                       <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">Audit Complete</span>
                    </div>
                    <button 
                      onClick={() => setAnalysisResult(null)}
                      className="text-[10px] text-amber-500 hover:underline"
                    >
                      Reset Engine
                    </button>
                  </div>

                  <div className="mb-6 p-4 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-[10px] text-neutral-500 uppercase font-black mb-1">Relevance Score</p>
                    <div className="flex items-end gap-2">
                      <span className="text-4xl font-black text-amber-500">{analysisResult.relevance_audit.score}</span>
                      <span className="text-neutral-600 mb-1 font-bold">/100</span>
                      <div className="ml-auto flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className={`h-1 w-4 rounded-full ${i < analysisResult.relevance_audit.score / 20 ? 'bg-amber-500' : 'bg-neutral-800'}`} />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h5 className="text-[10px] font-bold text-red-400 uppercase mb-3 flex items-center gap-2">
                        <TrendingDown size={14} /> Decaying Topics
                      </h5>
                      <div className="space-y-2">
                        {analysisResult.relevance_audit.decaying_topics.map((t, idx) => (
                          <div key={idx} className="p-3 bg-red-500/5 rounded-xl border border-red-500/10">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs font-bold">{t.topic}</span>
                              <span className="text-[10px] text-red-500">-{t.decline_percent}%</span>
                            </div>
                            <p className="text-[10px] text-neutral-500 leading-tight">{t.reason}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h5 className="text-[10px] font-bold text-green-400 uppercase mb-3 flex items-center gap-2">
                        <TrendingUp size={14} /> Urgent Gaps
                      </h5>
                      <div className="space-y-2">
                        {analysisResult.relevance_audit.urgent_gaps.map((g, idx) => (
                          <div key={idx} className="p-3 bg-green-500/5 rounded-xl border border-green-500/10">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs font-bold">{g.skill}</span>
                              <span className="text-[10px] text-green-500">+{g.growth_percent}%</span>
                            </div>
                            <p className="text-[10px] text-neutral-500 leading-tight">{g.reason}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/5">
                      <h5 className="text-sm font-bold text-amber-500 mb-2">Dynamic Patch: {analysisResult.dynamic_patch.title}</h5>
                      <p className="text-[10px] text-neutral-400 mb-4">{analysisResult.dynamic_patch.why_needed}</p>
                      <div className="bg-black/40 p-4 rounded-xl">
                        <ul className="space-y-1">
                           {analysisResult.dynamic_patch.module_outline.map((m, idx) => (
                             <li key={idx} className="text-[10px] text-neutral-300 flex items-center gap-2">
                               <div className="size-1 bg-amber-500 rounded-full" /> {m}
                             </li>
                           ))}
                        </ul>
                      </div>
                    </div>

                    <div className="bg-amber-500/10 p-4 rounded-2xl border border-amber-500/20">
                       <p className="text-[10px] text-amber-500 font-bold uppercase mb-2">Market ROI Statement</p>
                       <p className="text-xs text-neutral-300 leading-relaxed italic">“{analysisResult.roi_statement}”</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>
    </div>
  );
}

function TrashIcon({ size, className }: { size?: number, className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size || 24} 
      height={size || 24} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  );
}
