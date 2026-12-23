import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { SampleDataNotice } from "@/components/layout/sample-data-notice";
import { StoreHydration } from "@/components/layout/store-hydration";
import { Toaster } from "@/components/ui/toaster";
import { site } from "@/config/site";
import { siteUrl } from "@/config/site-url";
import { openGraphBase } from "@/lib/metadata";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: openGraphBase,
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#141414" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} antialiased`} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#main"
          className="fixed top-3 left-3 z-60 -translate-y-20 rounded-control bg-white px-4 py-3 font-medium text-black focus:translate-y-0"
        >
          Skip to main content
        </a>
        <Navbar />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
        <Toaster />
        <SampleDataNotice />
        <StoreHydration />
      </body>
    </html>
  );
}
