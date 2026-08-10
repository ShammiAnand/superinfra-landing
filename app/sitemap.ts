import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://superinfra.tech", changeFrequency: "weekly", priority: 1 },
    { url: "https://superinfra.tech/superinfra-whitepaper.pdf", changeFrequency: "monthly", priority: 0.8 },
  ];
}
