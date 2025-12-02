import { Link, Outlet, useLocation } from "react-router-dom";
import { Home, CheckSquare, Calendar, BookOpen, Sparkles, BarChart3, Settings, Info, Command, LogOut, User, Wind, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { SyncStatusBadge } from "@/components/google";
import { CommandPalette } from "@/components/CommandPalette";
import { getShortcutDisplay } from "@/hooks/useKeyboardShortcuts";
import { Button } from "@/components/ui/button";

// Zephyr Logo Component - Placeholder until AI-generated logo is ready
function ZephyrLogo({ className }: { className?: string }) {
  return (
    <div className={cn(
      "relative h-8 w-8 rounded-lg flex items-center justify-center overflow-hidden",
      "bg-gradient-to-br from-primary to-accent",
      "transition-all duration-150 group-hover:shadow-glow-primary",
      className
    )}>
      <Wind className="h-5 w-5 text-white animate-wind" />
    </div>
  );
}

const navItems = [
  { path: "/app", label: "Dashboard", icon: Home },
  { path: "/app/tasks", label: "Tasks", icon: CheckSquare },
  { path: "/app/calendar", label: "Calendar", icon: Calendar },
  { path: "/app/journal", label: "Journal", icon: BookOpen },
  { path: "/app/projects", label: "Projects", icon: Briefcase, isAI: true },
  { path: "/app/planner", label: "Planner", icon: Sparkles, isAI: true },
  { path: "/app/insights", label: "Insights", icon: BarChart3, isAI: true },
  { path: "/app/settings", label: "Settings", icon: Settings },
  { path: "/app/about", label: "About", icon: Info },
];

export function Layout() {
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Global Command Palette */}
      <CommandPalette />

      <nav className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <Link to="/app" className="flex items-center gap-2 group">
              <ZephyrLogo />
              <span className="text-xl font-bold text-foreground tracking-tighter">Zephyr</span>
            </Link>

            <div className="flex items-center gap-1">
              {/* Command Palette Trigger */}
              <button
                onClick={() => {
                  // Dispatch keyboard event to open command palette
                  window.dispatchEvent(
                    new KeyboardEvent("keydown", {
                      key: "k",
                      ctrlKey: true,
                      metaKey: true,
                      bubbles: true,
                    })
                  );
                }}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 mr-2 rounded-md text-sm",
                  "border border-border bg-secondary/50 text-muted-foreground",
                  "hover:bg-secondary hover:text-foreground transition-colors duration-150"
                )}
              >
                <Command className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="ml-1 text-xs opacity-70 font-mono">
                  {getShortcutDisplay("K", { ctrl: true })}
                </kbd>
              </button>

              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                      item.isAI && !isActive && "text-accent hover:text-accent"
                    )}
                  >
                    <Icon className={cn(
                      "h-4 w-4",
                      item.isAI && !isActive && "text-accent"
                    )} />
                    <span className="hidden sm:inline">{item.label}</span>
                  </Link>
                );
              })}

              {/* User Menu */}
              <div className="flex items-center gap-2 ml-2 pl-2 border-l border-border">
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span className="max-w-[150px] truncate">{user?.full_name || user?.email}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="text-muted-foreground hover:text-foreground"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="ml-2 hidden lg:inline">Logout</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground bg-card/50">
        <div className="flex items-center justify-center gap-4">
          <p className="flex items-center gap-2">
            <span className="font-semibold text-foreground">Zephyr</span>
            <span>v0.5.0</span>
            <span className="text-accent">Move with the wind</span>
          </p>
          <SyncStatusBadge compact />
        </div>
        <p className="mt-2 text-xs">
          Press{" "}
          <kbd className="px-1.5 py-0.5 rounded border border-border bg-secondary text-xs font-mono">
            {getShortcutDisplay("K", { ctrl: true })}
          </kbd>{" "}
          to open command palette
        </p>
      </footer>
    </div>
  );
}
