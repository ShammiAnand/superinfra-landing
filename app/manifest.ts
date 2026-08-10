import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Superinfra",
    short_name: "Superinfra",
    description: "The AI-native control plane for human-led, agent-operated infrastructure.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f4ef",
    theme_color: "#6650e8",
    icons: [
      { src: "/assets/logo-192.png", sizes: "192x192", type: "image/png" },
      { src: "/assets/logo-512.png", sizes: "512x512", type: "image/png" },
      { src: "/assets/logo-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
