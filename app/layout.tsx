import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const title = "Superinfra";
const description = "The AI-native control plane for human-led, agent-operated infrastructure.";
const url = "https://superinfra.tech";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title,
  description,
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/assets/avatar-dark-256.png", sizes: "256x256", type: "image/png" }],
    shortcut: "/favicon.svg",
    apple: "/assets/avatar-dark-512.png",
  },
  openGraph: {
    type: "website",
    siteName: title,
    title,
    description,
    url,
    images: [{ url: "/assets/banner-og-1200x630.png", width: 1200, height: 630, alt: `${title} — ${description}` }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/assets/banner-og-1200x630.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body></html>;
}
