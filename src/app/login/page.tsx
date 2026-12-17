"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { NirmaCoverPreview } from "@/components/shared/NirmaCoverPreview";
import { SHOWCASE_UNIVERSAL_COVER } from "@/lib/presets/sampleData";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabaseEnv } from "@/lib/supabase/config";

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") || "/lab";
  const nextPath =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/lab";

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    const env = getSupabaseEnv();
    if (!env) return;

    let active = true;
    fetch(`${env.url}/auth/v1/settings`, {
      headers: { apikey: env.anonKey },
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { external?: { google?: boolean } } | null) => {
        if (active && data?.external) {
          setGoogleEnabled(Boolean(data.external.google));
        }
      })
      .catch(() => {
        // Fallback handled on click
      });

    return () => {
      active = false;
    };
  }, []);

  const handleGoogleLogin = async () => {
    const env = getSupabaseEnv();
    if (!supabase || !env) {
      setError(
        "Supabase keys are not configured in .env yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable cloud sign-in."
      );
      return;
    }

    setError(null);
    setMessage(null);
    setGoogleLoading(true);

    try {
      const settingsRes = await fetch(`${env.url}/auth/v1/settings`, {
        headers: { apikey: env.anonKey },
        cache: "no-store",
      }).catch(() => null);

      if (settingsRes?.ok) {
        const settings = (await settingsRes.json()) as {
          external?: { google?: boolean };
        };
        if (settings.external && !settings.external.google) {
          setGoogleEnabled(false);
          setError(
            "Google provider is not enabled in your Supabase dashboard yet (Authentication -> Providers -> Google). Enable it with your OAuth Client ID & Secret, or use Email Sign-In below."
          );
          setGoogleLoading(false);
          return;
        }
      }

      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            nextPath
          )}`,
        },
      });
      if (oauthError) {
        setError(oauthError.message);
        setGoogleLoading(false);
      }
    } catch {
      setError("Could not start Google Sign-In. Try Email Sign-In below.");
      setGoogleLoading(false);
    }
  };

  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError(
        "Supabase keys are not configured in .env yet. Configure Supabase environment variables to sign in."
      );
      return;
    }

    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (mode === "signin") {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
          return;
        }
        router.push(nextPath);
        router.refresh();
      } else {
        const { error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
              nextPath
            )}`,
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        setMessage("Check your inbox to confirm your email, then sign in.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F3F2EC] text-[#161815] dark:bg-[#0D100D] dark:text-[#F1EFE8] lg:grid-cols-12">
      {/* LEFT ATMOSPHERIC EDITORIAL PANEL */}
      <aside className="hero-atmosphere relative flex flex-col justify-between overflow-hidden px-6 py-8 text-white sm:px-10 lg:col-span-6 lg:px-12 lg:py-10">
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="text-lg font-medium tracking-[-0.03em] text-white transition hover:opacity-85"
          >
            LabCraft
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-xs transition hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>

        <div className="relative z-10 my-10 grid grid-cols-1 items-center gap-8 xl:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="xl:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#C7D9B7]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C7D9B7]" />
              Templates &amp; Cloud Sync
            </span>

            <h1 className="mt-5 text-3xl font-medium leading-[1.08] tracking-[-0.03em] sm:text-4xl">
              Your lab formats,
              <br />
              <span className="text-[#C7D9B7]">ready in one click.</span>
            </h1>

            <p className="mt-4 max-w-[400px] text-sm leading-relaxed text-white/80">
              Save your university cover sheet, subject metadata, and formatting
              toggles once—or import a shared link from a classmate.
            </p>

            <ul className="mt-6 space-y-2.5 text-xs text-white/85">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C7D9B7]" />
                <span>Switch templates across subjects in one click</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C7D9B7]" />
                <span>Share layout links without exposing your roll number</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C7D9B7]" />
                <span>Private per-account storage, wiped cleanly on sign-out</span>
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, rotate: 2 }}
            animate={{ opacity: 1, y: 0, rotate: 1.5 }}
            whileHover={{ rotate: 0, scale: 1.02 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="hidden xl:col-span-5 xl:block"
          >
            <div className="bg-white p-1.5 shadow-[0_32px_64px_-20px_rgba(11,12,11,0.55)]">
              <NirmaCoverPreview cover={SHOWCASE_UNIVERSAL_COVER} compact />
            </div>
          </motion.div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-5 font-mono text-[11px] text-white/65">
          <span>LABCRAFT STUDIO · AUTHENTICATION</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C7D9B7]" />
            Encrypted Supabase Auth
          </span>
        </div>
      </aside>

      {/* RIGHT AUTHENTICATION CARD */}
      <main className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:col-span-6 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[440px] border border-[#DFDDD4] bg-white p-7 shadow-[0_24px_60px_-24px_rgba(11,12,11,0.12)] dark:border-[#2B332B] dark:bg-[#151915] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)] sm:p-9"
        >
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 border border-[#DFDDD4] bg-[#F3F2EC] p-1 dark:border-[#2B332B] dark:bg-[#101310]">
            {(
              [
                { id: "signin", label: "Sign In" },
                { id: "signup", label: "Create Account" },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setError(null);
                    setMessage(null);
                  }}
                  className="relative py-2 text-xs font-medium transition-colors cursor-pointer"
                >
                  {active ? (
                    <motion.span
                      layoutId="login-mode-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 bg-[#0B0C0B] dark:bg-[#E7ECE1]"
                    />
                  ) : null}
                  <span
                    className={`relative z-10 ${
                      active
                        ? "text-white dark:text-[#0B0C0B]"
                        : "text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8]"
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#495E40] dark:text-[#A9C496]">
              {mode === "signin" ? "WELCOME BACK" : "NEW ACCOUNT"}
            </p>
            <h2 className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[#161815] dark:text-[#F1EFE8]">
              {mode === "signin"
                ? "Sign in to LabCraft"
                : "Create your student account"}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5A6156] dark:text-[#A2ACA0]">
              {mode === "signin"
                ? "Access your saved cover templates, shared links, and profile defaults."
                : "Save templates across courses and import shared links from classmates."}
            </p>
          </div>

          {/* Alerts */}
          <AnimatePresence mode="wait">
            {error ? (
              <motion.div
                key="auth-error"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-5 flex items-start gap-2.5 border border-[#E5B8B8] bg-[#FDF2F2] px-3.5 py-2.5 text-xs text-[#991B1B] dark:border-[#6B2828] dark:bg-[#2A1414] dark:text-[#FCA5A5]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </motion.div>
            ) : message ? (
              <motion.div
                key="auth-message"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-5 flex items-start gap-2.5 border border-[#D2D6C8] bg-[#E8ECE2] px-3.5 py-2.5 text-xs text-[#273621] dark:border-[#394A32] dark:bg-[#1E281B] dark:text-[#C7D9B7]"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{message}</span>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Google Sign-In */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.99 }}
            onClick={() => void handleGoogleLogin()}
            disabled={loading || googleLoading}
            className="mt-6 flex w-full items-center justify-center gap-2.5 border border-[#DFDDD4] bg-white px-4 py-3 text-xs font-medium text-[#161815] transition hover:border-[#0B0C0B] hover:bg-[#FAF9F6] disabled:opacity-50 dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:hover:border-[#8FB37C] dark:hover:bg-[#232922] cursor-pointer"
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#273621] dark:text-[#A9C496]" />
            ) : (
              <GoogleIcon />
            )}
            <span>
              {googleLoading ? "Connecting to Google..." : "Continue with Google"}
            </span>
          </motion.button>

          {googleEnabled === false ? (
            <p className="mt-2 text-[11px] leading-relaxed text-[#5A6156] dark:text-[#A2ACA0]">
              Google OAuth is currently disabled in Supabase settings. Enable{" "}
              <span className="font-mono">Providers → Google</span> or sign in with
              email below.
            </p>
          ) : null}

          <div className="my-6 flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#848A80] dark:text-[#6E786A]">
            <span className="h-px flex-1 bg-[#DFDDD4] dark:bg-[#2B332B]" />
            <span>or with email</span>
            <span className="h-px flex-1 bg-[#DFDDD4] dark:bg-[#2B332B]" />
          </div>

          {/* Email Form */}
          <form onSubmit={(e) => void handleEmailAuth(e)} className="space-y-4">
            <AnimatePresence initial={false}>
              {mode === "signup" ? (
                <motion.div
                  key="full-name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22 }}
                  className="overflow-hidden"
                >
                  <label className="mb-1.5 block text-xs font-medium text-[#161815] dark:text-[#F1EFE8]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required={mode === "signup"}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Patel"
                    className="w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
                  />
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#161815] dark:text-[#F1EFE8]">
                Email Address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#161815] dark:text-[#F1EFE8]">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={
                    mode === "signin" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 pr-10 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.99 }}
              disabled={loading || googleLoading}
              className="inline-flex w-full items-center justify-center gap-2 bg-[#0B0C0B] px-4 py-3 text-xs font-medium text-white transition hover:bg-[#232722] disabled:opacity-50 dark:bg-[#E7ECE1] dark:text-[#0B0C0B] dark:hover:bg-white cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ArrowRight className="h-3.5 w-3.5" />
              )}
              <span>
                {loading
                  ? mode === "signin"
                    ? "Signing in..."
                    : "Creating account..."
                  : mode === "signin"
                    ? "Sign In"
                    : "Create Account"}
              </span>
            </motion.button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-[#DFDDD4] pt-5 text-xs text-[#5A6156] dark:border-[#2B332B] dark:text-[#A2ACA0]">
            <span>Want to try PDF export first?</span>
            <Link
              href="/lab"
              className="font-medium text-[#273621] underline underline-offset-4 hover:opacity-75 dark:text-[#A9C496]"
            >
              Continue as Guest
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3F2EC] text-xs text-[#5A6156] dark:bg-[#0D100D] dark:text-[#A2ACA0]">
          Loading sign-in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
