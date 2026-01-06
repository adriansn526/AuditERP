import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import MswInit from '@/mocks/MswInit';
import ClarityInit from "@/components/ClarityInit";
import GtmInit from "@/components/GtmInit";
import ClientScripts from "@/components/ClientScripts";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "CB ERP - Certification Bodies | Platformă ERP pentru Organisme de Certificare",
  description: "Platformă ERP dedicată pentru organisme de certificare (Certification Bodies). Gestionează audituri, certificări, conformitate și procese de acreditare într-un singur sistem integrat.",
  keywords: "certification bodies, organisme certificare, ERP certificare, management audituri, acreditare, conformitate, ISO, certificări, CB ERP, sistem management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
  return (
    <html lang="ro">
      <head />
      <body className={`${inter.variable} font-sans antialiased`}>
        {/* GTM noscript fallback */}
        {gtmId && (
          <noscript
            dangerouslySetInnerHTML={{
              __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
            }}
          />
        )}
        <MswInit />
        <ClientScripts />
        {/* Sync CookieYes consent -> Consent Mode */}
        <GtmInit />
        <ClarityInit />
        {children}
      </body>
    </html>
  );
}
