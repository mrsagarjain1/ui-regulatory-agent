"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutDashboard,
  MessageSquare,
  FileText,
  GitCompare,
  RefreshCw,
  Settings,
  PanelLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const navItems = [
  { label: "Home", href: "/", icon: Home },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "AI Chat", href: "/chat", icon: MessageSquare },
  { label: "Regulations", href: "/regulations", icon: FileText },
  { label: "Compare", href: "/compare", icon: GitCompare },
  { label: "Scraper", href: "/scraper", icon: RefreshCw },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full flex-col bg-sidebar text-sidebar-foreground transition-all duration-300 ease-in-out shadow-[2px_0_8px_-2px] shadow-black/5 dark:shadow-black/20",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Brand */}
      {!collapsed && (
        <div className="px-4 pt-4 pb-1">
          <p className="text-sm font-semibold tracking-tight text-foreground">Compliance Intelligence</p>
        </div>
      )}
      {collapsed && (
        <div className="flex justify-center pt-4 pb-1">
          <span className="text-lg font-bold text-primary">CI</span>
        </div>
      )}

      {/* Toggle button */}
      <div
        className={cn(
          "flex items-center p-3",
          collapsed ? "justify-center" : "justify-end"
        )}
      >
        <button
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <span className={cn("transition-transform duration-300", collapsed && "rotate-180")}>
            <PanelLeft className="h-4 w-4" />
          </span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1 px-2" aria-label="Main navigation">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                isActive
                  ? "bg-primary/10 text-primary border-l-3 border-primary"
                  : "text-muted-foreground",
                collapsed && "justify-center px-0"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive
                    ? "text-sidebar-primary"
                    : "text-muted-foreground group-hover:text-sidebar-accent-foreground"
                )}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
