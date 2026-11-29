import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { geistSans, geistMono } from "@/lib/fonts";
import { PrePaintScript } from "@/components/shared/pre-paint-script";
import { SkipLink } from "@/components/shared/skip-link";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { CSP_NONCE_REQUEST_HEADER } from "@/lib/security-headers";

export const metadata: Metadata = {
  metadataBase: new URL("https://juliusgrimm.dev"),
  title: {
    default: "Julius Grimm",
    template: "%s | Julius Grimm"
  },
  description: "Portfolio of Julius Grimm, founder of Levo Studio. Privacy-first software in TypeScript, Swift and Rust, hosted in Europe.",
  applicationName: "Julius Grimm",
  authors: [{ name: "Julius Grimm", url: "https://juliusgrimm.dev" }],
  creator: "Julius Grimm",
  publisher: "Julius Grimm",
  alternates: {
    canonical: "/"
  },
  keywords: [
    "Julius Grimm",
    "Julius Grimm Portfolio",
    "Levo Studio",
    "full-stack developer",
    "Next.js developer",
    "UI UX designer",
    "web app developer",
    "portfolio 2026"
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/icon.png", type: "image/png" }
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-icon.png" }]
  },
  openGraph: {
    title: "Julius Grimm",
    description: "Case studies and projects by Julius Grimm, founder of Levo Studio.",
    url: "https://juliusgrimm.dev",
    siteName: "Julius Grimm",
    images: [{ url: "/jg_badge.png", width: 1200, height: 630, alt: "Julius Grimm Portfolio Badge" }],
    locale: "en_US",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Julius Grimm",
    description: "Case studies and projects by Julius Grimm, founder of Levo Studio.",
    images: ["/jg_badge.png"]
  }
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>): Promise<React.JSX.Element> {
  const cspNonce = (await headers()).get(CSP_NONCE_REQUEST_HEADER) ?? undefined;

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <PrePaintScript cspNonce={cspNonce} />
      </head>
      <body className="flex min-h-screen flex-col">
        <SkipLink />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
