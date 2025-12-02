/**
 * Footer component for command palette.
 */

import { Sparkles } from "lucide-react";

export function CommandFooter() {
  return (
    <div className="flex items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground">
      <div className="flex items-center gap-3">
        <span>
          <kbd className="rounded border px-1">↑↓</kbd> Navigate
        </span>
        <span>
          <kbd className="rounded border px-1">↵</kbd> Select
        </span>
        <span>
          <kbd className="rounded border px-1">Esc</kbd> Close
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <Sparkles className="h-3 w-3 text-accent" />
        <span className="font-medium bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Zephyr AI
        </span>
      </div>
    </div>
  );
}
