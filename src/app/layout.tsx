import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MeshBackground } from "@/components/glass";
import { StoreHydrator } from "@/features/logger/StoreHydrator";
import { RegisterServiceWorker } from "@/components/RegisterServiceWorker";
import { ViewportVars } from "@/components/ViewportVars";
import { MotionProvider } from "@/components/MotionProvider";
import { ThemeSync } from "@/components/ThemeSync";
import { CloudSync } from "@/features/sync/CloudSync";
import { THEME_BOOT_SCRIPT } from "@/lib/prefs";

export const metadata: Metadata = {
  title: "ProteinSnap",
  description: "Regional protein tracker. Snap a thali, log in seconds.",
  applicationName: "ProteinSnap",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "ProteinSnap",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // lets us paint under the notch and use env(safe-area-inset-*)
  interactiveWidget: "resizes-content", // Android Chrome: the keyboard shrinks the layout viewport, so fixed docks ride above it
  themeColor: "#e9efe6",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="antialiased">
        <MeshBackground />
        <ThemeSync />
        <CloudSync />
        <StoreHydrator />
        <RegisterServiceWorker />
        <ViewportVars />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
