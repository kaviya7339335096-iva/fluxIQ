import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function Navbar({ isCollapsed }: { isCollapsed?: boolean }) {
  return (
    <nav className={cn(
      "fixed top-0 right-0 z-30 transition-all duration-300",
      isCollapsed ? "w-full lg:w-[calc(100%-80px)]" : "w-full lg:w-[calc(100%-250px)]"
    )}>
      <div className="mx-auto w-full h-16 flex items-center justify-between px-6 md:px-12 relative overflow-hidden backdrop-blur-md border-b border-white/5 bg-black/20">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          {/* Mobile menu spacer */}
          <div className="lg:hidden w-10 h-10 shrink-0" />

          {/* Brand/Meta info */}
          <div className="hidden sm:flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
              <div className="size-1.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-green-400 uppercase tracking-wider">FutuFlux Engine Active</span>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-4 relative z-10">
            <NavLink 
              to="/" 
              className={({ isActive }) => cn(
                "hidden lg:block px-3 py-1.5 text-xs font-bold transition-colors", 
                isActive ? "text-amber-500" : "text-neutral-400 hover:text-white"
              )}
            >
              Home
            </NavLink>
            <NavLink 
              to="/analytics" 
              className={({ isActive }) => cn(
                "hidden sm:block px-3 py-1.5 text-xs font-bold transition-colors", 
                isActive ? "text-amber-500" : "text-neutral-400 hover:text-white"
              )}
            >
              Analytics
            </NavLink>
            <NavLink 
              to="/pricing" 
              className={({ isActive }) => cn(
                "hidden lg:block px-3 py-1.5 text-xs font-bold transition-colors", 
                isActive ? "text-amber-500" : "text-neutral-400 hover:text-white"
              )}
            >
              Pricing
            </NavLink>
            <NavLink 
              to="/mission" 
              className={({ isActive }) => cn(
                "hidden lg:block px-3 py-1.5 text-xs font-bold transition-colors", 
                isActive ? "text-amber-500" : "text-neutral-400 hover:text-white"
              )}
            >
              Mission
            </NavLink>
            <button className="px-6 py-2 rounded-full border border-amber-500/50 bg-amber-500/10 text-amber-500 text-xs font-bold transition-all duration-300 hover:bg-amber-500 hover:text-black hover:shadow-[0_0_20px_rgba(245,158,11,0.2)] ml-2">
              Explore Assets
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
