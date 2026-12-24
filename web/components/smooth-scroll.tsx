"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

declare global {
  interface Window {
    vcLenis?: Lenis;
  }
}

/**
 * Lenis smooth scrolling for the whole site. Skipped for users who prefer
 * reduced motion. Inner scroll areas (raw JSON, review queue, tables) keep
 * their own scrolling, and in-page anchor links glide to their target.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      allowNestedScroll: true,
    });
    window.vcLenis = lenis;

    return () => {
      lenis.destroy();
      window.vcLenis = undefined;
    };
  }, []);

  // New page: start at the top, like a normal navigation.
  useEffect(() => {
    window.vcLenis?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}
