import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "@fontsource/amiri-quran/400.css";
import "@fontsource-variable/source-serif-4/opsz.css";
import "@fontsource-variable/source-serif-4/opsz-italic.css";
import "@fontsource-variable/nunito-sans";
import "@fontsource-variable/nunito-sans/wght-italic.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";
import "./noir-theme.css";
import "./glass.css";

export const metadata: Metadata = {
  title: "Qasas · stories of the prophets",
  description:
    "Stories of the prophets, told slowly: a cinematic audio reader in English and Roman Hinglish.",
  icons: {
    icon: "/assets/qasas-noir.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#070709",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
