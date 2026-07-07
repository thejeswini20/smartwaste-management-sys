import { useState, type FormEvent } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Trash2,
  Bell,
  Route,
  BarChart3,
  LogOut,
  Leaf,
  Search,
  PanelLeftClose,
  PanelLeft,
  Moon,
  Sun,
} from "lucide-react";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { ConnectionBanner } from "./ConnectionBanner";
import { NotificationBell } from "./NotificationBell";
import { SmartWasteChatbot } from "./chat/SmartWasteChatbot";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/bins", label: "Bins", icon: Trash2 },
  { to: "/alerts", label: "Alerts", icon: Bell },
  { to: "/routes", label: "Routes", icon: Route },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

export function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");

  function onSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const q = search.trim();
    if (q) navigate(`/bins?q=${encodeURIComponent(q)}`);
  }

  return (
    <div className="flex min-h-screen bg-[hsl(var(--background))]">
      {/* Desktop sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 72 : 224 }}
        className="relative hidden shrink-0 flex-col border-r border-[hsl(var(--border))] bg-white shadow-soft dark:bg-[hsl(var(--card))] md:flex"
      >
        <div
          className={cn(
            "flex items-center gap-2 border-b border-[hsl(var(--border))] px-4 py-4",
            sidebarCollapsed && "justify-center px-2"
          )}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#16a34a] text-white shadow-card">
            <Leaf className="h-5 w-5" />
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="min-w-0 overflow-hidden"
              >
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Smart Waste
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Collection</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-2">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              title={label}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  sidebarCollapsed && "justify-center px-2",
                  isActive
                    ? "bg-emerald-50 text-emerald-800 shadow-soft dark:bg-emerald-950/60 dark:text-emerald-200"
                    : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/80"
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[hsl(var(--border))] p-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn("w-full justify-start gap-2 rounded-xl", sidebarCollapsed && "justify-center px-0")}
            onClick={() => setSidebarCollapsed((c) => !c)}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <PanelLeft className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
            {!sidebarCollapsed && <span className="text-xs">Collapse</span>}
          </Button>
        </div>
      </motion.aside>

      {/* Mobile drawer overlay + panel */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[hsl(var(--border))] bg-white shadow-xl transition-transform duration-300 dark:bg-[hsl(var(--card))] md:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full pointer-events-none"
        )}
      >
        <div className="flex items-center gap-2 border-b border-[hsl(var(--border))] px-4 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#16a34a] text-white">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">Smart Waste</p>
            <p className="text-xs text-slate-500">Collection</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                  isActive
                    ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                    : "text-slate-600 dark:text-slate-400"
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <ConnectionBanner />
        <header className="sticky top-0 z-40 flex min-h-14 flex-wrap items-center gap-3 border-b border-[hsl(var(--border))] bg-white/90 px-3 py-2 shadow-soft backdrop-blur dark:bg-[hsl(var(--card))]/95 md:px-6">
          <button
            type="button"
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <PanelLeft className="h-5 w-5" />
          </button>

          <form
            onSubmit={onSearchSubmit}
            className="relative hidden min-w-[200px] max-w-md flex-1 sm:block"
          >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search bins, areas…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              aria-label="Search bins and areas"
            />
          </form>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="rounded-xl"
              onClick={toggleTheme}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <NotificationBell />
            <div className="flex items-center gap-2 rounded-2xl border border-[hsl(var(--border))] bg-slate-50 px-2 py-1 dark:bg-slate-900/80">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                {(user?.username ?? "?")[0].toUpperCase()}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{user?.username}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Admin</p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Sign out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="border-b border-[hsl(var(--border))] bg-white px-2 py-2 dark:bg-[hsl(var(--card))] sm:hidden">
          <form onSubmit={onSearchSubmit} className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              aria-label="Search"
            />
          </form>
          <div className="mt-2 flex gap-1 overflow-x-auto pb-1">
            {nav.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <SmartWasteChatbot />
    </div>
  );
}
