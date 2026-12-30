import { notFound } from "next/navigation";
import ArtGallery from "./ArtGallery";

export const metadata = { title: "World art · dev", robots: { index: false } };

export default function ArtPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ArtGallery />;
}
