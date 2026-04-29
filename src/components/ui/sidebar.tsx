'use client';

import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, 
  BarChart3, 
  BadgeDollarSign, 
  Target, 
  Menu, 
  X,
  ChevronRight,
  BrainCircuit,
  Newspaper,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Home', icon: Home, href: '/' },
  { name: 'Analytics', icon: BarChart3, href: '/analytics' },
  { name: 'News', icon: Newspaper, href: '/news' },
  { name: 'Pricing', icon: BadgeDollarSign, href: '/pricing' },
  { name: 'Mission', icon: Target, href: '/mission' },
  { name: 'Sign Up', icon: UserPlus, href: '/auth' },
];

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileOpen: boolean;
  onMobileToggle: () => void;
}

export function Sidebar({ isCollapsed, onToggle, isMobileOpen, onMobileToggle }: SidebarProps) {
  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onMobileToggle}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Toggle */}
      <button 
        onClick={onMobileToggle}
        className="fixed top-4 left-4 z-50 p-2 bg-neutral-900 border border-white/10 rounded-lg lg:hidden"
      >
        {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar Container */}
      <motion.aside
        animate={{ 
          width: isCollapsed ? 80 : 250,
          x: (typeof window !== 'undefined' && window.innerWidth < 1024) ? (isMobileOpen ? 0 : -250) : 0
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={cn(
          "fixed lg:relative top-0 left-0 z-40 h-screen",
          "bg-black/40 backdrop-blur-xl border-r border-white/10",
          "flex flex-col py-8 px-4 overflow-hidden shrink-0"
        )}
      >
        {/* Toggle Button (Desktop) */}
        <button 
          onClick={onToggle}
          className="hidden lg:flex absolute -right-3 top-20 z-50 size-6 bg-amber-500 rounded-full items-center justify-center border border-black/20 shadow-lg hover:scale-110 transition-transform"
        >
          <ChevronRight size={14} className={cn("text-black transition-transform duration-300", !isCollapsed && "rotate-180")} />
        </button>

        {/* Logo */}
        <div className={cn("flex items-center gap-3 px-2 mb-12", isCollapsed ? "justify-center" : "justify-start")}>
          <div className="p-2 bg-amber-500/20 rounded-lg shrink-0">
            <BrainCircuit className="size-6 text-amber-500" />
          </div>
          {!isCollapsed && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-white font-bold tracking-tighter text-xl whitespace-nowrap"
            >
              Flux<span className="text-amber-500">IQ</span>
            </motion.div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              title={isCollapsed ? item.name : undefined}
              className={({ isActive }) => cn(
                "flex items-center w-full p-3 rounded-xl transition-all duration-200 group relative",
                isActive 
                  ? "bg-amber-500/10 text-amber-400" 
                  : "text-neutral-400 hover:text-white hover:bg-white/5",
                isCollapsed ? "justify-center" : "justify-between"
              )}
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} className="shrink-0 group-hover:scale-110 transition-transform duration-200" />
                    {!isCollapsed && (
                      <motion.span 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="font-medium whitespace-nowrap"
                      >
                        {item.name}
                      </motion.span>
                    )}
                  </div>
                  
                  {isActive && (
                    <motion.div 
                      layoutId="active-indicator"
                      className="absolute left-0 w-1 h-6 bg-amber-500 rounded-r-full"
                    />
                  )}
                  
                  {!isCollapsed && (
                    <ChevronRight 
                      size={14} 
                      className={cn(
                        "transition-transform",
                        isActive ? "opacity-100 rotate-90" : "opacity-0 group-hover:opacity-100"
                      )} 
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer / User Profile Mockup */}
        <div className="mt-auto px-2 pt-6 border-t border-white/5 overflow-hidden">
          <div className={cn("flex items-center gap-3", isCollapsed ? "justify-center" : "justify-start")}>
            <div className="size-10 rounded-full bg-gradient-to-tr from-amber-500 to-amber-200 p-[1px] shrink-0">
              <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-xs font-bold">
                FL
              </div>
            </div>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <p className="text-sm font-bold text-white whitespace-nowrap">FutuFlux AI</p>
                <p className="text-[10px] text-neutral-500 uppercase font-bold tracking-widest leading-none mt-1 whitespace-nowrap">Engine Active</p>
              </motion.div>
            )}
          </div>
        </div>
      </motion.aside>
    </>
  );
}
