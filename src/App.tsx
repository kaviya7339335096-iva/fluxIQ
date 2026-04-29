/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/ui/navbar";
import { Sidebar } from "@/components/ui/sidebar";
import Home from "@/pages/Home";
import Analytics from "@/pages/Analytics";
import Pricing from "@/pages/Pricing";
import Mission from "@/pages/Mission";
import NewsPage from "@/pages/NewsPage";
import Auth from "@/pages/Auth";

export default function App() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <Router>
      <div className="min-h-screen bg-black flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar 
          isCollapsed={isCollapsed} 
          onToggle={() => setIsCollapsed(!isCollapsed)} 
          isMobileOpen={isMobileOpen}
          onMobileToggle={() => setIsMobileOpen(!isMobileOpen)}
        />

        {/* Main Content Area */}
        <main className="flex-1 relative h-screen overflow-y-auto scroll-smooth flex flex-col">
          {/* Subtle background glow */}
          <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_-20%,rgba(245,158,11,0.05),transparent_70%)]" />
          
          <Navbar isCollapsed={isCollapsed} />

          <div className="flex-1 w-full flex flex-col">
            <div className="px-6 md:px-12 pt-24 pb-20 max-w-7xl mx-auto w-full">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/news" element={<NewsPage />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/mission" element={<Mission />} />
                <Route path="/auth" element={<Auth />} />
              </Routes>
            </div>
          </div>
        </main>
      </div>
    </Router>
  );
}
