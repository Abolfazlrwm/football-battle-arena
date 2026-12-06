"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Search as SearchIcon, X } from "lucide-react";
import { buildSearchIndex, matchesQuery, type SearchItem } from "@/lib/search-index";
import { cx } from "@/lib/cx";

const GROUP_ORDER: SearchItem["type"][] = ["Team", "Captain", "League"];
const LISTBOX_ID = "search-results";
const optionId = (index: number) => `search-option-${index}`;

/**
 * Command-palette style global search. Opened via the navbar's search
 * button or Cmd/Ctrl+K (see SearchProvider). Arrow keys move the active
 * result across all groups, Enter navigates, Escape closes.
 */
export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const index = useMemo(() => buildSearchIndex(), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = q === "" ? index : index.filter((item) => matchesQuery(item, q));
    return GROUP_ORDER.flatMap((type) => matches.filter((m) => m.type === type));
  }, [index, query]);

  // Reset the active row whenever the query changes, and reset the query
  // itself whenever the overlay opens. Adjusting state during render
  // (rather than in an effect) avoids an extra cascading render — React
  // bails out before committing. See the Navbar's mobile-menu-close
  // logic for the same pattern.
  const [lastQuery, setLastQuery] = useState(query);
  if (query !== lastQuery) {
    setLastQuery(query);
    setActiveIndex(0);
  }

  const [lastOpen, setLastOpen] = useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }

  // Genuine side effects (DOM mutation, focus) stay in an effect. The
  // element that opened the palette gets focus back when it closes.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.documentElement.style.overflow = "hidden";
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.documentElement.style.overflow = "";
      cancelAnimationFrame(id);
      if (opener && document.contains(opener)) opener.focus();
    };
  }, [open]);

  // Keep the keyboard-active option scrolled into view.
  useEffect(() => {
    if (!open) return;
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  function go(item: SearchItem | undefined) {
    if (!item) return;
    router.push(item.href);
    onClose();
  }

  /** Combobox keys live on the input, so Enter on the close button still closes. */
  function onInputKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Home" && results.length > 0) {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End" && results.length > 0) {
      e.preventDefault();
      setActiveIndex(results.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[activeIndex]);
    }
  }

  /** Dialog-wide: Escape closes from anywhere; Tab is trapped inside the modal. */
  function onDialogKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusables = [...panelRef.current.querySelectorAll<HTMLElement>("input, button:not([tabindex='-1'])")];
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  if (!open) return null;

  let runningIndex = -1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]"
      onKeyDown={onDialogKeyDown}
    >
      <div aria-hidden className="absolute inset-0 bg-arena-black/80 backdrop-blur-sm" onClick={onClose} />

      <div
        ref={panelRef}
        className="relative w-full max-w-lg overflow-hidden rounded-lg border border-arena-line bg-arena-charcoal shadow-elevated"
      >
        <div className="flex items-center gap-3 border-b border-arena-line px-4">
          <SearchIcon size={18} className="shrink-0 text-arena-mist" strokeWidth={1.75} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Search teams, captains, leagues…"
            aria-label="Search teams, captains, leagues"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={LISTBOX_ID}
            aria-autocomplete="list"
            aria-activedescendant={results.length > 0 ? optionId(activeIndex) : undefined}
            autoComplete="off"
            spellCheck={false}
            className="h-14 flex-1 bg-transparent text-body text-arena-fog placeholder:text-arena-smoke focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="shrink-0 text-arena-mist hover:text-arena-fog"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {results.length === 0 ? "No results" : `${results.length} result${results.length === 1 ? "" : "s"}`}
        </p>
        <div id={LISTBOX_ID} role="listbox" aria-label="Search results" className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-body-sm text-arena-mist">
              No matches for &ldquo;{query.trim()}&rdquo;. Try a club, a captain, or a country.
            </p>
          ) : (
            GROUP_ORDER.map((type) => {
              const groupItems = results.filter((r) => r.type === type);
              if (groupItems.length === 0) return null;
              return (
                <div key={type} role="group" aria-labelledby={`search-group-${type}`} className="mb-2 last:mb-0">
                  <p id={`search-group-${type}`} className="px-3 py-1.5 text-label text-arena-smoke">{type}s</p>
                  {groupItems.map((item) => {
                    runningIndex += 1;
                    const idx = runningIndex;
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={`${item.type}-${item.href}`}
                        id={optionId(idx)}
                        type="button"
                        role="option"
                        aria-selected={active}
                        tabIndex={-1}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => go(item)}
                        className={cx(
                          "flex w-full items-center justify-between rounded-sm px-3 py-2.5 text-left transition-colors",
                          active ? "bg-arena-charcoal-raised" : "hover:bg-arena-charcoal-raised"
                        )}
                      >
                        <span className="text-body-sm text-arena-fog">{item.label}</span>
                        <span className="text-caption text-arena-mist">{item.sublabel}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
