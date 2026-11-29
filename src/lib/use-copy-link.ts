"use client";

import { useEffect, useRef, useState } from "react";
import { copyTextToClipboard } from "./clipboard";

/**
 * Copy-to-clipboard with a transient "copied" flag, shared by the
 * match simulator, the Arena Cup, and the season simulator.
 */
export function useCopyLink(resetMs = 2000) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  async function copy(text: string) {
    if (await copyTextToClipboard(text)) {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), resetMs);
    }
  }

  return { copied, copy };
}
