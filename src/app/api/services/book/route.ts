import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { DAILY_SLOTS } from "@/lib/services-data";
import { createServiceBooking, fetchServicesSettings } from "@/lib/services-repo";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      serviceId,
      serviceTitle,
      serviceCategory,
      bookingDate,
      slotNumber,
      exactTime,
      consultationMode,
      concern,
      customerName,
      customerPhone,
    } = body;

    if (!serviceTitle || typeof serviceTitle !== "string") {
      return NextResponse.json({ error: "Service selection is required" }, { status: 400 });
    }
    if (!bookingDate || !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
      return NextResponse.json({ error: "Valid preferred date is required" }, { status: 400 });
    }
    const slotNum = Number(slotNumber);
    const slotDef = DAILY_SLOTS.find((s) => s.slotNumber === slotNum);
    if (!slotDef) {
      return NextResponse.json({ error: "Valid consultation slot is required" }, { status: 400 });
    }
    if (!concern || typeof concern !== "string" || !concern.trim()) {
      return NextResponse.json(
        { error: "Please describe your concern or issue" },
        { status: 400 }
      );
    }

    const mode =
      consultationMode === "Live Video Call" ? "Live Video Call" : "WhatsApp Chat";

    const result = await createServiceBooking({
      serviceId: serviceId || null,
      serviceTitle: serviceTitle.trim(),
      serviceCategory: serviceCategory || null,
      bookingDate,
      slotNumber: slotNum,
      slotLabel: slotDef.fullLabel,
      exactTime: exactTime ? String(exactTime).trim() : null,
      consultationMode: mode,
      concern: concern.trim(),
      customerName: customerName ? String(customerName).trim() : null,
      customerPhone: customerPhone ? String(customerPhone).trim() : null,
    });

    if (result.conflict || !result.booking) {
      return NextResponse.json(
        {
          error:
            "This consultation slot has already been booked for the selected date. Please pick another available slot.",
        },
        { status: 409 }
      );
    }

    const { contact } = await fetchServicesSettings();
    const cleanPhone = (contact.whatsappNumber || "96569679787").replace(/[^0-9]/g, "");

    const lines = [
      `*ROZANA GLOBAL — WORLDWIDE DESK APPOINTMENT*`,
      ``,
      `*Booking Ref:* ${result.booking.id.slice(0, 8).toUpperCase()}`,
      `*Service:* ${result.booking.serviceTitle}`,
      result.booking.serviceCategory
        ? `*Category:* ${result.booking.serviceCategory}`
        : null,
      `*Preferred Date:* ${result.booking.bookingDate}`,
      `*Slot:* SLOT ${result.booking.slotNumber} — ${slotDef.fullLabel}`,
      result.booking.exactTime ? `*Exact Time:* ${result.booking.exactTime}` : null,
      `*Consultation Mode:* ${result.booking.consultationMode}`,
      result.booking.customerName ? `*Name:* ${result.booking.customerName}` : null,
      result.booking.customerPhone
        ? `*Mobile / WhatsApp:* ${result.booking.customerPhone}`
        : null,
      ``,
      `*Concern / Issue:*`,
      result.booking.concern,
    ].filter((line): line is string => line !== null);

    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;

    revalidatePath("/admin/services");
    return NextResponse.json({
      success: true,
      booking: result.booking,
      whatsappUrl,
    });
  } catch (err) {
    console.error("Create service booking error:", err);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
