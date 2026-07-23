import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const rateRecord = await prisma.currencyRate.findUnique({
      where: { code: "KWD" },
    });
    return NextResponse.json({ rate: rateRecord?.rate || 275.5 });
  } catch (err) {
    return NextResponse.json({ rate: 275.5 }); // fallback safe default
  }
}
