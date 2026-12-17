"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (e?: MouseEvent<HTMLElement>) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

const STORAGE_KEY = "labcraft-theme";

function applyThemeToDom(next: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
    setMounted(true);
  }, []);

  const toggleTheme = useCallback(
    (e?: MouseEvent<HTMLElement>) => {
      const next: Theme = theme === "dark" ? "light" : "dark";
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const startViewTransition = (
        document as Document & {
          startViewTransition?: (cb: () => void) => {
            ready: Promise<void>;
          };
        }
      ).startViewTransition;

      if (startViewTransition && !prefersReducedMotion) {
        const rect = e?.currentTarget?.getBoundingClientRect();
        const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
        const y = rect ? rect.top + rect.height / 2 : window.innerHeight - 40;
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );

        const transition = startViewTransition.call(document, () => {
          applyThemeToDom(next);
          setTheme(next);
        });

        void transition.ready.then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 460,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        });
        return;
      }

      document.documentElement.classList.add("theme-transitioning");
      applyThemeToDom(next);
      setTheme(next);
      window.setTimeout(() => {
        document.documentElement.classList.remove("theme-transitioning");
      }, 360);
    },
    [theme]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}

      {/* Floating Bottom-Right Dark Mode Toggle */}
      <motion.button
        type="button"
        onClick={(e) => toggleTheme(e)}
        whileHover={{ y: -2, scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 360, damping: 24 }}
        aria-label={
          mounted && theme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode"
        }
        title={
          mounted && theme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode"
        }
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full border border-[#2C332B] bg-[#0B0C0B]/92 px-3.5 py-2 text-xs font-medium text-[#F1EFE8] shadow-[0_14px_32px_-8px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors hover:border-[#495E40] hover:bg-[#161A16] dark:border-[#394537] dark:bg-[#181D17]/95 dark:text-[#F1EFE8] dark:hover:border-[#8FB37C] cursor-pointer"
      >
        <span className="relative flex h-4 w-4 items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            {mounted && theme === "dark" ? (
              <motion.span
                key="sun"
                initial={{ opacity: 0, rotate: -70, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 70, scale: 0.6 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-center text-[#E5C97B]"
              >
                <Sun className="h-3.5 w-3.5" />
              </motion.span>
            ) : (
              <motion.span
                key="moon"
                initial={{ opacity: 0, rotate: 70, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: -70, scale: 0.6 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-center text-[#C7D9B7]"
              >
                <Moon className="h-3.5 w-3.5" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em]">
          {mounted && theme === "dark" ? "Light" : "Dark"}
        </span>
      </motion.button>
    </ThemeContext.Provider>
  );
}
