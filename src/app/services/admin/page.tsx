import React from "react";
import { cookies } from "next/headers";
import ServicesAdminClient from "@/components/ServicesAdminClient";
import { getServicesSessionInfo } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Services Admin | Rozana Global",
};

export default async function ServicesAdminPage() {
  const cookieStore = await cookies();
  const token =
    cookieStore.get("services-admin-session")?.value ||
    cookieStore.get("admin-session")?.value;
  const session = await getServicesSessionInfo(token);

  return <ServicesAdminClient session={session} />;
}
