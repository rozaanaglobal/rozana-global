import React from "react";
import ServicesClient from "@/components/ServicesClient";
import { fetchServicesCatalog, fetchServicesSettings } from "@/lib/services-repo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Worldwide NRI Desk — Online Indian Services | Rozana Global",
  description:
    "Dedicated Indian & NRI services for expats worldwide: eSIM activation, Airtel/Vi/Jio roaming & OTP support, Google Pay/PhonePe UPI setup, PAN, Aadhaar, AP RC transfer, Ration Card, Rythu Bharosa & more.",
};

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([
    fetchServicesCatalog(false),
    fetchServicesSettings(),
  ]);

  return (
    <ServicesClient
      initialServices={services}
      contact={settings.contact}
    />
  );
}
