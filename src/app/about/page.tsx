import type { Metadata } from "next";
import AboutPageClient from "@/components/AboutPageClient";

export const metadata: Metadata = {
  title: "About Us | Rozana Global – Premium Dry Fruits & Chocolates",
  description:
    "Learn about Rozana Global (formerly City Agencies) — established in 2021 in Guntur & Kuwait. We import premium dry fruits, nuts, dates, chocolates & spices from Saudi Arabia to India.",
  keywords: [
    "about rozana global",
    "city agencies guntur",
    "dry fruits importer india",
    "saudi dates india",
    "premium dry fruits guntur",
    "rozana global story",
  ],
  openGraph: {
    title: "About Us | Rozana Global",
    description:
      "Established in 2021 in Guntur. Importers of premium dry fruits, dates & chocolates from Saudi Arabia.",
    url: "https://rozanaglobal.com/about",
    siteName: "Rozana Global",
    locale: "en_US",
    type: "website",
  },
};

export default function AboutPage() {
  return <AboutPageClient />;
}
