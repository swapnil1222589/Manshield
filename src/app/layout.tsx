import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ManShieldProvider } from "@/context/ManShieldContext";
import { DesktopShell } from "@/components/shell/DesktopShell";

export const metadata: Metadata = {
  title: "ManShield — Your safety. Your privacy. Your control.",
  description:
    "Open-source, privacy-first personal safety toolkit for emergency guidance, legal awareness, verified support resources, and encrypted local incident documentation.",
  applicationName: "ManShield",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F6FA" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1220" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ManShieldProvider>
          <DesktopShell>{children}</DesktopShell>
        </ManShieldProvider>
      </body>
    </html>
  );
}
