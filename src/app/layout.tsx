import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getSettings } from "@/lib/settings";

/* Self-hosted fonts (downloaded from Google Fonts, variable weights) — no runtime
   Google requests, better privacy and Core Web Vitals. */
const cormorant = localFont({
  src: [
    { path: "./fonts/cormorantgaramond-300-normal.woff2", weight: "300 600", style: "normal" },
    { path: "./fonts/cormorantgaramond-400-italic.woff2", weight: "300 600", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = localFont({
  src: [
    { path: "./fonts/jost-300-normal.woff2", weight: "300 600", style: "normal" },
    { path: "./fonts/jost-300-italic.woff2", weight: "300 600", style: "italic" },
  ],
  variable: "--font-jost",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { default: s.seoTitle, template: `%s — ${s.brandName}` },
    description: s.seoDescription,
    icons: { icon: "/favicon.png" },
    openGraph: {
      title: s.seoTitle,
      description: s.seoDescription,
      type: "website",
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
