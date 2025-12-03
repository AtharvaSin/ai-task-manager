import { Link, useLocation } from "react-router-dom";
import { MoreHorizontal, Calendar, BookOpen, BarChart3, Settings, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isAI?: boolean;
}

const secondaryNavItems: NavItem[] = [
  { path: "/app/calendar", label: "Calendar", icon: Calendar },
  { path: "/app/journal", label: "Journal", icon: BookOpen, isAI: true },
  { path: "/app/insights", label: "Insights", icon: BarChart3, isAI: true },
];

const utilityNavItems: NavItem[] = [
  { path: "/app/settings", label: "Settings", icon: Settings },
  { path: "/app/about", label: "Help & About", icon: HelpCircle },
];

export function MoreMenu() {
  const location = useLocation();

  const isAnySecondaryActive = [...secondaryNavItems, ...utilityNavItems].some(
    (item) => location.pathname === item.path
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150",
            isAnySecondaryActive
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
        >
          <MoreHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">More</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {secondaryNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <DropdownMenuItem key={item.path} asChild>
              <Link
                to={item.path}
                className={cn(
                  "flex items-center gap-2 w-full cursor-pointer",
                  isActive && "bg-primary/10",
                  item.isAI && "text-accent"
                )}
              >
                <Icon className={cn("h-4 w-4", item.isAI && "text-accent")} />
                <span>{item.label}</span>
                {item.isAI && (
                  <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-accent/10 text-accent font-medium">
                    AI
                  </span>
                )}
              </Link>
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        {utilityNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <DropdownMenuItem key={item.path} asChild>
              <Link
                to={item.path}
                className={cn(
                  "flex items-center gap-2 w-full cursor-pointer",
                  isActive && "bg-primary/10"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
