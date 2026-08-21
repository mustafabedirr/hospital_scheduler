import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-body", display: "swap" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-heading", display: "swap" });
const jetBrainsMono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-data", display: "swap" });

export const metadata: Metadata = {
  title: "Hospital Workforce Manager",
  description: "Shift planning, staffing and realtime operations dashboard.",
  icons: {
    icon: "/icons/medishift-brand.png",
    shortcut: "/icons/medishift-brand.png",
    apple: "/icons/medishift-brand.png",
  },
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body suppressHydrationWarning className={`${inter.variable} ${manrope.variable} ${jetBrainsMono.variable}`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
