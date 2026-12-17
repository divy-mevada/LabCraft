"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

const BRAND_CHARS = ["L", "a", "b", "C", "r", "a", "f", "t"];

interface LabCraftLoaderProps {
  label?: string;
  fullScreen?: boolean;
}

/**
 * Sequential letter-wave loading indicator inspired by smooth character luminance pulses.
 */
export function LabCraftLoader({
  label = "LOADING WORKSPACE",
  fullScreen = false,
}: LabCraftLoaderProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 select-none ${
        fullScreen
          ? "fixed inset-0 z-[100] bg-[#F3F2EC]/95 text-[#0B0C0B] backdrop-blur-md dark:bg-[#0D100D]/95 dark:text-[#F1EFE8]"
          : "py-16 text-[#0B0C0B] dark:text-[#F1EFE8]"
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading LabCraft"
    >
      <div className="flex items-baseline font-sans text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
        {BRAND_CHARS.map((char, idx) => (
          <motion.span
            key={`${char}-${idx}`}
            animate={{
              opacity: [0.22, 1, 0.22],
              y: [0, -2, 0],
            }}
            transition={{
              duration: 1.35,
              repeat: Infinity,
              ease: "easeInOut",
              delay: idx * 0.085,
            }}
            className="inline-block will-change-[opacity,transform]"
          >
            {char}
          </motion.span>
        ))}
      </div>

      <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#5A6156] dark:text-[#A2ACA0]">
        {label}
      </span>
    </div>
  );
}

const PREFETCH_ROUTES = ["/", "/lab", "/project", "/login"];

function RouteTransitionWatcher() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [isNavigating, setIsNavigating] = useState(false);
  const showDelayRef = useRef<number | null>(null);
  const hideSafetyRef = useRef<number | null>(null);
  const lastRouteKey = useRef("");

  const routeKey = `${pathname}?${searchParams?.toString() ?? ""}`;

  // Idle background prefetch so swapping between Home, Lab, Project & Login is warm
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const route of PREFETCH_ROUTES) {
        if (route !== pathname) {
          router.prefetch(route);
        }
      }
    }, 650);

    return () => window.clearTimeout(timer);
  }, [pathname, router]);

  // Clear loader once destination route paints
  useEffect(() => {
    if (lastRouteKey.current !== "" && lastRouteKey.current !== routeKey) {
      if (showDelayRef.current) {
        window.clearTimeout(showDelayRef.current);
        showDelayRef.current = null;
      }
      if (hideSafetyRef.current) {
        window.clearTimeout(hideSafetyRef.current);
        hideSafetyRef.current = null;
      }
      const raf = requestAnimationFrame(() => {
        setIsNavigating(false);
      });
      lastRouteKey.current = routeKey;
      return () => cancelAnimationFrame(raf);
    }
    lastRouteKey.current = routeKey;
  }, [routeKey]);

  // Detect internal link clicks & browser back/forward navigation
  useEffect(() => {
    const triggerPendingNavigation = () => {
      if (showDelayRef.current) window.clearTimeout(showDelayRef.current);
      if (hideSafetyRef.current) window.clearTimeout(hideSafetyRef.current);

      // Avoid flashing for ultra-fast cached transitions (< 90ms)
      showDelayRef.current = window.setTimeout(() => {
        setIsNavigating(true);
      }, 90);

      // Safety clear if navigation gets cancelled
      hideSafetyRef.current = window.setTimeout(() => {
        setIsNavigating(false);
      }, 12000);
    };

    const handleDocumentClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      if (
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        anchor.getAttribute("rel")?.includes("external")
      ) {
        return;
      }

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      try {
        const dest = new URL(anchor.href, window.location.origin);
        if (dest.origin !== window.location.origin) return;
        const nextFull = `${dest.pathname}${dest.search}`;
        const curFull = `${window.location.pathname}${window.location.search}`;
        if (nextFull !== curFull) {
          triggerPendingNavigation();
        }
      } catch {
        // Ignore malformed URLs
      }
    };

    const handlePopState = () => {
      triggerPendingNavigation();
    };

    document.addEventListener("click", handleDocumentClick, true);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      window.removeEventListener("popstate", handlePopState);
      if (showDelayRef.current) window.clearTimeout(showDelayRef.current);
      if (hideSafetyRef.current) window.clearTimeout(hideSafetyRef.current);
    };
  }, []);

  return (
    <AnimatePresence>
      {isNavigating ? (
        <motion.div
          key="labcraft-route-buffer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-[100]"
        >
          <LabCraftLoader fullScreen label="PREPARING STUDIO" />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function RouteTransitionOverlay() {
  return (
    <Suspense fallback={null}>
      <RouteTransitionWatcher />
    </Suspense>
  );
}
