import type { Metadata } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { CagClickAnalytics } from "./analytics";
import "./globals.css";

const GA_MEASUREMENT_ID = "G-RX22KJHC7N";

export const metadata: Metadata = {
  title: "CAG | Candidate Assessment Group",
  description: "A smarter, more thoughtful approach to talent acquisition and candidate assessment.",
  metadataBase: new URL("https://candidateassessmentgroup.com")
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
        <CagClickAnalytics />
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
      </body>
    </html>
  );
}
