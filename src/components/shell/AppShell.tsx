import { AnimatePresence, motion } from "framer-motion";
import React, { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Activity,
  BarChart3,
  DatabaseZap,
  LayoutDashboard,
  Presentation,
  RefreshCw,
  Target as TargetIcon
} from "lucide-react";
import { cn } from "../../lib/cn";
import { GlobalFilters } from "./GlobalFilters";

type NavItem = {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const navItems = useMemo<NavItem[]>(
    () => [
      { to: "/", label: "Executive", icon: <LayoutDashboard className="h-4 w-4" /> },
      { to: "/category", label: "Category Mgmt", icon: <BarChart3 className="h-4 w-4" /> },
      { to: "/quality", label: "Data Quality", icon: <DatabaseZap className="h-4 w-4" /> },
      { to: "/story", label: "Sales Story", icon: <Presentation className="h-4 w-4" />, badge: "Mode" },
      { to: "/automation", label: "Automation", icon: <RefreshCw className="h-4 w-4" /> },
      { to: "/clients", label: "Client KPIs", icon: <TargetIcon className="h-4 w-4" /> }
    ],
    []
  );

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <div className="pointer-events-none fixed inset-0 grid-bg opacity-40" />

      <div className="relative mx-auto flex min-h-screen max-w-[1600px]">
        <aside
          className={cn(
            "sticky top-0 h-screen border-r border-white/10 bg-ink-950/80 backdrop-blur",
            collapsed ? "w-[72px]" : "w-[272px]"
          )}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-3 px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-700/15 shadow-glow">
                  <Activity className="h-5 w-5 text-accent-600" />
                </div>
                <AnimatePresence initial={false}>
                  {!collapsed && (
                    <motion.div
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      className="leading-tight"
                    >
                      <div className="text-sm font-semibold tracking-wide">BI Workspace</div>
                      <div className="text-xs text-zinc-400">CPG / Retail Sandbox</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button
                onClick={() => setCollapsed((v) => !v)}
                className={cn(
                  "rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-zinc-300 transition",
                  "hover:border-accent-600/40 hover:bg-accent-700/10 hover:text-zinc-100"
                )}
                aria-label="Toggle sidebar"
              >
                {collapsed ? "»" : "«"}
              </button>
            </div>

            <nav className="px-3">
              <div className="space-y-1">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition",
                        "border border-transparent hover:border-accent-600/25 hover:bg-accent-700/10",
                        isActive ? "bg-accent-700/15 border-accent-600/25 shadow-glow" : "text-zinc-300"
                      )
                    }
                  >
                    <div className="text-zinc-200">{item.icon}</div>
                    <AnimatePresence initial={false}>
                      {!collapsed && (
                        <motion.div
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -6 }}
                          className="flex min-w-0 flex-1 items-center justify-between gap-2"
                        >
                          <span className="truncate">{item.label}</span>
                          {item.badge && (
                            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-zinc-300">
                              {item.badge}
                            </span>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </NavLink>
                ))}
              </div>
            </nav>

            <div className="mt-auto p-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <LayoutDashboard className="h-4 w-4 text-accent-600" />
                  <span className="font-medium text-zinc-200">Live filters</span>
                </div>
                <div className="mt-2">
                  <GlobalFilters compact={collapsed} />
                </div>
              </div>
              <div className="mt-3 text-[11px] text-zinc-500">
                Route: <span className="text-zinc-400">{location.pathname}</span>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

