'use client'

import { SplineScene } from "@/components/ui/spline";
import { Card } from "@/components/ui/card"
import { Spotlight } from "@/components/ui/spotlight"
import { motion } from "motion/react"
 
import { Link, useNavigate } from "react-router-dom";
 
export function SplineSceneBasic() {
  const navigate = useNavigate();

  return (
    <Card className="w-full h-[600px] bg-neutral-900 border border-white/5 shadow-2xl rounded-3xl relative overflow-hidden">
      <div className="flex h-full flex-col lg:flex-row">
        {/* Left content */}
        <div className="flex-1 p-8 md:p-12 relative z-10 flex flex-col justify-center">
          <motion.div 
            initial={{ opacity: 0, x: -20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ 
              type: "spring", 
              stiffness: 100, 
              damping: 10, // Anticipation & Slow In/Out
              delay: 0.3 
            }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full w-fit mb-6"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">New Engine Update</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              type: "spring", 
              stiffness: 80, 
              damping: 12, // Arcs & Timing
              delay: 0.4 
            }}
            className="text-4xl md:text-5xl lg:text-7xl font-bold text-white leading-tight"
          >
            Bridging <span className="text-amber-500">Industry Gaps</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1, ease: "circOut" }}
            className="mt-6 text-neutral-400 max-w-lg text-lg leading-relaxed"
          >
            FluxIQ leverages the FutuFlux Engine to analyze real-world skill demand trends and evaluate curriculum relevance with deep data insights.
          </motion.p>
          <div className="mt-10 flex flex-wrap gap-4">
            <motion.button 
              whileHover={{ 
                scale: 1.1, 
                transition: { type: "spring", stiffness: 400, damping: 10 } // Exaggeration
              }} 
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('/analytics')}
              className="px-8 py-4 rounded-2xl bg-amber-500 text-black font-bold hover:bg-amber-400 transition-all shadow-[0_0_30px_rgba(245,158,11,0.3)]"
            >
              View Market Reports
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/news')}
              className="px-8 py-4 rounded-2xl bg-white/5 text-white font-bold border border-white/10 hover:bg-white/10 transition-all"
            >
              Live Feed
            </motion.button>
          </div>
        </div>

        {/* Right content */}
        <div className="flex-1 relative group">
          <motion.div 
            className="w-full h-full"
            initial={{ scale: 0.8, opacity: 0, rotateY: 20 }}
            animate={{ scale: 1, opacity: 1, rotateY: 0 }}
            transition={{ 
              type: "spring",
              stiffness: 260,
              damping: 20,
              delay: 0.2
            }}
            whileHover={{ 
              scale: 1.05,
              transition: { 
                type: "spring", 
                stiffness: 400, 
                damping: 10, // More "boing" for squash and stretch
                mass: 1
              } 
            }}
            whileTap={{ scale: 0.95 }}
          >
            <SplineScene 
              scene="https://prod.spline.design/TxdN4QT9tmnsvxbq/scene.splinecode"
              className="w-full h-full relative z-10"
            />
          </motion.div>
          
          {/* Principles Floating Badges */}
          <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {['Squash & Stretch', 'Anticipation', 'Follow Through'].map((tag) => (
              <span key={tag} className="px-3 py-1 bg-black/50 border border-white/10 rounded-full text-[8px] font-black uppercase text-amber-500 backdrop-blur-sm">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}
