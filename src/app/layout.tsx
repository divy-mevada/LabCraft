import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { RouteTransitionOverlay } from "@/components/shared/LabCraftLoader";
import { SmoothScrollProvider } from "@/components/shared/SmoothScrollProvider";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-serif-academic",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "LabCraft — Academic Lab Manual & Technical Report Studio",
  description:
    "Turn raw .cpp, .py, .java, and .sql files, terminal screenshots, and GitHub repositories into print-ready PDFs and editable Word (.docx) documents in seconds.",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('labcraft-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-[#F3F2EC] text-[#161815] font-sans selection:bg-[#495E40] selection:text-white dark:bg-[#0D100D] dark:text-[#F1EFE8] dark:selection:bg-[#749265] dark:selection:text-[#0B0C0B]">
        <ThemeProvider>
          <RouteTransitionOverlay />
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
