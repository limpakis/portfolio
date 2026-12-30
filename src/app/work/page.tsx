import type { Metadata } from "next";
import TopBar from "@/components/TopBar";
import WorkContent from "@/components/WorkContent";

export const metadata: Metadata = {
  title: "Work · Sotirios Lympakis",
  description: "Projects, hackathons and background of Sotirios Lympakis.",
  alternates: { canonical: "/work" },
  openGraph: {
    type: "website",
    url: "/work",
    siteName: "Sotirios Lympakis",
    title: "Work · Sotirios Lympakis",
    description: "Projects, hackathons and background of Sotirios Lympakis.",
    locale: "en_US",
  },
};

export default function WorkPage() {
  return (
    <>
      <TopBar variant="light" />
      <WorkContent />
    </>
  );
}
