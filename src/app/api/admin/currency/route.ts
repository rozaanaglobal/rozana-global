import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { rate } = await request.json();
    const rateVal = parseFloat(rate);

    if (isNaN(rateVal) || rateVal <= 0) {
      return NextResponse.json({ error: "Invalid exchange rate value" }, { status: 400 });
    }

    const updated = await prisma.currencyRate.upsert({
      where: { code: "KWD" },
      update: { rate: rateVal },
      create: { code: "KWD", rate: rateVal },
    });

    return NextResponse.json({ success: true, rate: updated.rate });
  } catch (err) {
    console.error("Admin currency update error:", err);
    return NextResponse.json({ error: "Failed to update exchange rate" }, { status: 500 });
  }
}
