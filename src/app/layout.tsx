// src/app/layout.tsx
import "./globals.css";
import { Providers } from "./providers";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Clinic PMS",
  description: "Автоматизированная система учета приема пациентов в поликлинике.",
  authors: [{ name: "Clinic PMS Team" }],
  openGraph: {
    title: "Clinic PMS",
    description: "Система учета приема пациентов в поликлинике",
    type: "website",
    locale: "ru_RU",
  },
  twitter: {
    card: "summary_large_image",
    title: "Clinic PMS",
    description: "Система учета приема пациентов в поликлинике",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// ИСПРАВЛЕНО: viewport вынесен в отдельный экспорт согласно требованиям Next.js 15
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
