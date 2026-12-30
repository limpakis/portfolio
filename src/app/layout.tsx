import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const title = "Sotirios Lympakis · Software Engineer";
const description =
  "Sotirios Lympakis, software engineer (AI & full-stack) and Computer Science student at NKUA. Hackathon winner; web apps and AI tools.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Sotirios Lympakis",
    title,
    description,
    locale: "en_US",
  },
  twitter: { card: "summary", title, description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
