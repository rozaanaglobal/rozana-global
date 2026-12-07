import { NextResponse } from "next/server";
import { DAILY_SLOTS } from "@/lib/services-data";
import { fetchBookedSlotsForDate } from "@/lib/services-repo";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "Valid date (YYYY-MM-DD) is required" },
        { status: 400 }
      );
    }

    const bookedSlotNumbers = await fetchBookedSlotsForDate(date);
    const slots = DAILY_SLOTS.map((slot) => ({
      ...slot,
      isBooked: bookedSlotNumbers.includes(slot.slotNumber),
    }));

    return NextResponse.json({
      success: true,
      date,
      bookedSlotNumbers,
      availableCount: slots.filter((s) => !s.isBooked).length,
      totalCount: slots.length,
      slots,
    });
  } catch (err) {
    console.error("Fetch service slots error:", err);
    return NextResponse.json({ error: "Failed to check slots" }, { status: 500 });
  }
}
