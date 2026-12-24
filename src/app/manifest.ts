import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ManShield — Personal Safety Toolkit",
    short_name: "ManShield",
    description:
      "Your safety. Your privacy. Your control. Open-source, privacy-first personal safety toolkit.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F6FA",
    theme_color: "#2563EB",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
