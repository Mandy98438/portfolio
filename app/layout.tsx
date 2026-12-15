import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Dither } from "@/components/Dither";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { StatusBar } from "@/components/StatusBar";
import { getSite } from "@/lib/content";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });
const site = getSite();

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // Each page names its own address here, so copies of the site on other hosts don't compete with it.
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: site.title, url: "./", images: [{ url: "/og.png", width: 1200, height: 630, alt: `A circuit board with the name ${site.name} and parts labelled projects, about and contact` }] },
  twitter: { card: "summary_large_image" },
  title: { default: `${site.title}: ${site.role}`, template: `%s | ${site.title}` },
  description: site.statement,
};
export const viewport: Viewport = { themeColor: "#0b0b0c" };

// Runs before paint so saved light mode and paused motion apply from the first frame.
const restoreChoices = `try{for(const k of ["layer","motion"]){const v=localStorage.getItem(k);if(v)document.documentElement.dataset[k]=v}}catch{}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col lg:pb-8">
        <script dangerouslySetInnerHTML={{ __html: restoreChoices }} />
        <a href="#main" className="sr-only z-50 bg-bg p-3 focus:not-sr-only focus:fixed">Skip to content</a>
        <Dither />
        <Nav />
        <main id="main" className="relative isolate flex-1">{children}</main>
        <Footer />
        <StatusBar />
      </body>
    </html>
  );
}
