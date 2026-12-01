"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";

// The overlay (motion + lucide + a chunk of its own) is code-split and
// only mounted after the first open — the app's initial JS stays lean.
const SearchOverlay = dynamic(
  () => import("./search-overlay").then((m) => ({ default: m.SearchOverlay })),
  { ssr: false }
);

interface SearchContextValue {
  open: () => void;
}

const SearchContext = createContext<SearchContextValue | null>(null);

export function useSearch(): SearchContextValue {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error("useSearch must be used within SearchProvider");
  return ctx;
}

/** Provides global search state + the Cmd/Ctrl+K shortcut to the whole app. */
export function SearchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  // Stay unmounted until first use; keep mounted afterwards so the close
  // animation can play and re-opens are instant.
  const [hasOpened, setHasOpened] = useState(false);

  function openSearch() {
    setHasOpened(true);
    setIsOpen(true);
  }

  function toggleSearch() {
    setHasOpened(true);
    setIsOpen((v) => !v);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleSearch();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <SearchContext.Provider value={{ open: openSearch }}>
      {children}
      {hasOpened && <SearchOverlay open={isOpen} onClose={() => setIsOpen(false)} />}
    </SearchContext.Provider>
  );
}
