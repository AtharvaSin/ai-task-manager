import { useEffect, useCallback, useRef } from "react";

type KeyboardShortcutHandler = (event: KeyboardEvent) => void;

interface ShortcutConfig {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  shift?: boolean;
  alt?: boolean;
  handler: KeyboardShortcutHandler;
  preventDefault?: boolean;
}

/**
 * Hook for registering global keyboard shortcuts
 * Handles both Ctrl (Windows/Linux) and Cmd (Mac) modifiers
 */
export function useKeyboardShortcut(
  key: string,
  handler: KeyboardShortcutHandler,
  options: {
    ctrl?: boolean;
    shift?: boolean;
    alt?: boolean;
    preventDefault?: boolean;
    enabled?: boolean;
  } = {}
) {
  const {
    ctrl = false,
    shift = false,
    alt = false,
    preventDefault = true,
    enabled = true,
  } = options;

  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Check if user is typing in an input field
      const target = event.target as HTMLElement;
      const isInputField =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // Allow shortcuts with Ctrl/Cmd even in input fields for specific keys
      const allowInInput = ctrl && ["k", "n", "Enter"].includes(key);
      if (isInputField && !allowInInput) return;

      // Check modifiers - support both Ctrl (Windows) and Cmd (Mac)
      const ctrlOrMeta = ctrl ? event.ctrlKey || event.metaKey : true;
      const shiftMatch = shift ? event.shiftKey : !event.shiftKey;
      const altMatch = alt ? event.altKey : !event.altKey;

      // Check if the key matches (case-insensitive)
      const keyMatch = event.key.toLowerCase() === key.toLowerCase();

      if (keyMatch && ctrlOrMeta && shiftMatch && altMatch) {
        if (preventDefault) {
          event.preventDefault();
          event.stopPropagation();
        }
        handlerRef.current(event);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [key, ctrl, shift, alt, preventDefault, enabled]);
}

/**
 * Hook for registering multiple keyboard shortcuts at once
 */
export function useKeyboardShortcuts(shortcuts: ShortcutConfig[]) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check if user is typing in an input field
      const target = event.target as HTMLElement;
      const isInputField =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      for (const shortcut of shortcuts) {
        // Check modifiers
        const ctrlOrMeta = shortcut.ctrl || shortcut.meta
          ? event.ctrlKey || event.metaKey
          : true;
        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;
        const altMatch = shortcut.alt ? event.altKey : !event.altKey;
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();

        // Allow Ctrl/Cmd shortcuts in input fields
        const allowInInput =
          (shortcut.ctrl || shortcut.meta) &&
          ["k", "n", "Enter"].includes(shortcut.key);

        if (isInputField && !allowInInput) continue;

        if (keyMatch && ctrlOrMeta && shiftMatch && altMatch) {
          if (shortcut.preventDefault !== false) {
            event.preventDefault();
            event.stopPropagation();
          }
          shortcut.handler(event);
          break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts]);
}

/**
 * Returns a display-friendly string for a keyboard shortcut
 */
export function getShortcutDisplay(
  key: string,
  options: { ctrl?: boolean; shift?: boolean; alt?: boolean } = {}
): string {
  const isMac =
    typeof navigator !== "undefined" &&
    navigator.platform.toUpperCase().indexOf("MAC") >= 0;

  const parts: string[] = [];

  if (options.ctrl) {
    parts.push(isMac ? "⌘" : "Ctrl");
  }
  if (options.shift) {
    parts.push(isMac ? "⇧" : "Shift");
  }
  if (options.alt) {
    parts.push(isMac ? "⌥" : "Alt");
  }

  // Format special keys
  const keyDisplay =
    key === "Enter"
      ? isMac
        ? "↵"
        : "Enter"
      : key === "Escape"
        ? "Esc"
        : key.toUpperCase();

  parts.push(keyDisplay);

  return parts.join(isMac ? "" : "+");
}

/**
 * Shortcut indicator component helper
 */
export function formatShortcut(shortcut: string): string {
  const isMac =
    typeof navigator !== "undefined" &&
    navigator.platform.toUpperCase().indexOf("MAC") >= 0;

  return shortcut
    .replace("Ctrl+", isMac ? "⌘" : "Ctrl+")
    .replace("Shift+", isMac ? "⇧" : "Shift+")
    .replace("Alt+", isMac ? "⌥" : "Alt+");
}
