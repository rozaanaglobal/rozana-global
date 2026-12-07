import type { Metadata } from "next";
import "./globals.css";
import { ShopProvider } from "@/context/ShopContext";
import FestivalPopup from "@/components/FestivalPopup";

export const metadata: Metadata = {
  title: "Rozana Global | Premium Dry Fruits, Dates & Imported Essentials",
  description: "Experience the luxury of premium quality dry fruits, authentic Saudi dates, organic honey, exotic spices, and luxury chocolates at Rozana Global.",
  keywords: ["dry fruits", "saudi dates", "honey", "spices", "chocolates", "saffron", "perfumes", "imported foods", "Guntur", "Kuwait"],
  authors: [{ name: "Rozana Global" }],
  openGraph: {
    title: "Rozana Global | Premium Dry Fruits & Dates",
    description: "Premium dry fruits, dates, and imported food products delivered right to your doorstep.",
    url: "https://rozanaglobal.com",
    siteName: "Rozana Global",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Architects+Daughter&family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-brand-cream text-brand-brown selection:bg-brand-gold selection:text-brand-brown">
        <ShopProvider>
          {children}
          <FestivalPopup />
        </ShopProvider>
      </body>
    </html>
  );
}
