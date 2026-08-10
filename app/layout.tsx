import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const name = "Superinfra";
const title = "Superinfra — Infrastructure, under control";
const description =
  "The AI-native control plane for human-led, agent-operated infrastructure. One live model, governed execution, and independently verified outcomes.";
const url = "https://superinfra.tech";
const og = "/assets/banner-og-1200x630.png";
const email = "founders@superinfra.tech";
const linkedin = "https://www.linkedin.com/company/superinfratech";

export const viewport: Viewport = {
  themeColor: "#f6f4ef",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: title, template: `%s — ${name}` },
  description,
  applicationName: name,
  alternates: { canonical: "/" },
  keywords: [
    "infrastructure control plane",
    "AI infrastructure",
    "agent-operated infrastructure",
    "infrastructure automation",
    "governed execution",
    "infrastructure graph",
    "Terraform",
    "Kubernetes",
  ],
  authors: [{ name }],
  creator: name,
  publisher: name,
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/assets/logo-32.png", sizes: "32x32", type: "image/png" },
      { url: "/assets/logo-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.svg",
    apple: [{ url: "/assets/logo-180.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: { capable: true, title: name, statusBarStyle: "default" },
  openGraph: {
    type: "website",
    siteName: name,
    title,
    description,
    url,
    locale: "en_US",
    images: [{ url: og, width: 1200, height: 630, type: "image/png", alt: `${name} — ${description}` }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: og, alt: `${name} — ${description}` }],
  },
};

// Organisation schema, so search and social surfaces resolve the brand, the
// logo, and the profiles rather than guessing at them.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${url}/#organization`,
      name,
      url,
      description,
      email,
      logo: { "@type": "ImageObject", url: `${url}/assets/logo-512.png`, width: 512, height: 512 },
      image: `${url}${og}`,
      sameAs: [linkedin],
      contactPoint: [{ "@type": "ContactPoint", email, contactType: "sales" }],
    },
    {
      "@type": "WebSite",
      "@id": `${url}/#website`,
      url,
      name,
      description,
      publisher: { "@id": `${url}/#organization` },
      inLanguage: "en",
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
        <script
          type="application/ld+json"
          // The payload is a literal defined above, not user input.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
