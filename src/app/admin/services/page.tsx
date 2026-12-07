import React from "react";
import AdminServicesClient from "@/components/AdminServicesClient";
import {
  fetchServicesCatalog,
  fetchServicesSettings,
  listServiceBookings,
} from "@/lib/services-repo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kuwait Services Management | Rozana Admin",
};

export default async function AdminServicesPage() {
  const [services, settings, bookings] = await Promise.all([
    fetchServicesCatalog(true),
    fetchServicesSettings(),
    listServiceBookings(),
  ]);

  return (
    <AdminServicesClient
      initialServices={services}
      initialContact={settings.contact}
      initialLimitations={settings.limitations}
      initialBookings={bookings}
    />
  );
}
