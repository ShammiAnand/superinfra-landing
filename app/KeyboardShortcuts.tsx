"use client";

import { useEffect } from "react";

export default function KeyboardShortcuts() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target?.matches("input, textarea, select, [contenteditable='true']");
      if (isTyping || event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "e") window.location.href = "mailto:founders@superinfra.tech?subject=Superinfra%20private%20beta";
      else if (key === "w") document.querySelector<HTMLAnchorElement>("#hero-whitepaper-download")?.click();
      else if (key === "g") {
        document.querySelector<HTMLElement>("#interactive-graph")?.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => document.querySelector<SVGGElement>(".topology-node")?.focus(), 450);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  return null;
}
