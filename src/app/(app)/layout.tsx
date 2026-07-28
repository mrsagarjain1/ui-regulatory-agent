"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { HealthIndicator } from "@/components/layout/health-indicator";
import { MobileDrawer } from "@/components/layout/mobile-drawer";
import { NavProgress } from "@/components/layout/nav-progress";
import { CommandPalette } from "@/components/layout/command-palette";
import { ScrollToTop } from "@/components/shared/scroll-to-top";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <div className="flex h-screen overflow-hidden">
      <NavProgress />
      <CommandPalette />
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:flex-col border-r border-border">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />
        {/* Health Indicator at sidebar bottom */}
        <div className="mt-auto border-t border-border">
          <HealthIndicator />
        </div>
      </div>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="flex items-center gap-3 border-b border-border px-4 py-3 md:hidden">
          <MobileDrawer />
          <span className="text-sm font-semibold">Compliance Intelligence</span>
        </header>

        {/* Page content with transitions */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6" aria-label="Main content">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <ScrollToTop />
    </div>
  );
}
