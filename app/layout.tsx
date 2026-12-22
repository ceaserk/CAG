import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CAG | Candidate Assessment Group",
  description: "A smarter, more thoughtful approach to talent acquisition and candidate assessment.",
  metadataBase: new URL("https://candidateassessmentgroup.com")
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<Analytics /></body></html>;
}