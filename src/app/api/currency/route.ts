import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Cache the rate for 1 hour to avoid hammering the exchange API
let cachedRate: number | null = null;
let cacheTime = 0;
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

async function fetchLiveRate(): Promise<number> {
  try {
    const res = await fetch("https://api.exchangerate-api.com/v4/latest/KWD", {
      next: { revalidate: 3600 },
    });
    const data = await res.json();
    return data.rates?.INR || 307.59;
  } catch {
    return 307.59;
  }
}

export async function GET() {
  try {
    const now = Date.now();

    // Return cached rate if fresh
    if (cachedRate && now - cacheTime < CACHE_TTL) {
      return NextResponse.json({ rate: cachedRate });
    }

    // Try to get live rate
    const liveRate = await fetchLiveRate();

    // Update DB with the fresh rate
    await prisma.currencyRate.upsert({
      where: { code: "KWD" },
      update: { rate: liveRate },
      create: { code: "KWD", rate: liveRate },
    });

    cachedRate = liveRate;
    cacheTime = now;

    return NextResponse.json({ rate: liveRate });
  } catch (err) {
    // Fallback to DB rate
    try {
      const rateRecord = await prisma.currencyRate.findUnique({ where: { code: "KWD" } });
      return NextResponse.json({ rate: rateRecord?.rate || 307.59 });
    } catch {
      return NextResponse.json({ rate: 307.59 });
    }
  }
}

export async function POST(req: Request) {
  try {
    const { rate } = await req.json();
    if (!rate || isNaN(rate)) return NextResponse.json({ error: "Invalid rate" }, { status: 400 });

    await prisma.currencyRate.upsert({
      where: { code: "KWD" },
      update: { rate },
      create: { code: "KWD", rate },
    });

    cachedRate = rate;
    cacheTime = Date.now();

    return NextResponse.json({ rate });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update rate" }, { status: 500 });
  }
}
