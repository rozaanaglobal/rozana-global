import { NextResponse } from "next/server";
import { fetchServicesCatalog, fetchServicesSettings } from "@/lib/services-repo";

export async function GET() {
  try {
    const [services, settings] = await Promise.all([
      fetchServicesCatalog(false),
      fetchServicesSettings(),
    ]);

    return NextResponse.json({
      success: true,
      services,
      contact: settings.contact,
      limitations: settings.limitations,
    });
  } catch (err) {
    console.error("Fetch public services error:", err);
    return NextResponse.json({ error: "Failed to fetch services" }, { status: 500 });
  }
}
