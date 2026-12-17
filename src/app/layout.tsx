import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Meterline Cost Optimizer — Cut Your LLM Bill in 60 Seconds",
  description: "Free tool to analyze your LLM workload and find cheaper models, caching, batch pricing, and routing savings. Supports OpenAI, Anthropic, Gemini, Mistral, DeepSeek, Groq, Together AI.",
  keywords: ["LLM cost optimization", "AI cost calculator", "token pricing", "model comparison", "prompt caching", "batch API"],
  authors: [{ name: "Meterline" }],
  creator: "Meterline",
  publisher: "Meterline",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://meterline.dev",
    siteName: "Meterline Cost Optimizer",
    title: "Meterline Cost Optimizer — Cut Your LLM Bill in 60 Seconds",
    description: "Free tool to analyze your LLM workload and find cheaper models, caching, batch pricing, and routing savings.",
    images: [
      {
        url: "/og-default.png",
        width: 1200,
        height: 630,
        alt: "Meterline Cost Optimizer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Meterline Cost Optimizer",
    description: "Cut your LLM bill in 60 seconds. Free analysis across 20+ models.",
    images: ["/og-default.png"],
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export const viewport: Viewport = {
  themeColor: "#0891b2",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <link rel="preconnect" href="https://api.openai.com" />
        <link rel="dns-prefetch" href="https://api.openai.com" />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}