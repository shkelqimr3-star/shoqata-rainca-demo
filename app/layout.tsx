import type { Metadata } from "next";
import "./globals.css";
import "./premium.css";
import "./portali/portal.css";
import "./mobile.css";
import SiteChrome from "@/components/SiteChrome";
import { isPreview } from "@/lib/runtime-config";

export const metadata: Metadata = {
  metadataBase: new URL("https://shoqata-rainca-demo.vercel.app"),
  title: { default: "Shoqata Rainca", template: "%s · Shoqata Rainca" },
  description: "Faqja zyrtare e Shoqatës Rainca – aktivitete, projekte, anëtarësi dhe transparencë.",
  applicationName: "Shoqata Rainca",
  keywords: ["Shoqata Rainca", "Raincë", "diaspora", "projekte", "anëtarësi", "transparencë"],
  openGraph: {
    type: "website",
    locale: "sq_AL",
    siteName: "Shoqata Rainca",
    title: "Shoqata Rainca · Për Raincën. Bashkë.",
    description: "Projektet, historia, anëtarësia dhe transparenca e Shoqatës Rainca.",
    images: [{ url: "/rainca-original.jpeg", width: 1200, height: 630, alt: "Pamje origjinale e Raincës" }]
  },
  twitter: { card: "summary_large_image", title: "Shoqata Rainca", description: "Për Raincën. Bashkë.", images: ["/rainca-original.jpeg"] },
  robots: { index: true, follow: true },
  icons: { icon: "/rainca-trees.svg", shortcut: "/rainca-trees.svg" },
  manifest: "/manifest.webmanifest"
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0c2018" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sq">
      <body><SiteChrome>
        {isPreview && <p className="preview-notice">Version testues · Shifrat e anëtarësisë përdorin të dhëna sintetike.</p>}
        {children}
      </SiteChrome></body>
    </html>
  );
}
