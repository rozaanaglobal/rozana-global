import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key");

    if (!key) {
      return NextResponse.json({ error: "Missing key" }, { status: 400 });
    }

    const setting = await prisma.globalSetting.findUnique({
      where: { key },
    });

    return NextResponse.json({ setting });
  } catch (err) {
    console.error("Admin fetch setting error:", err);
    return NextResponse.json({ error: "Failed to fetch setting" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { key, value } = body;

    if (!key || typeof value !== "string") {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const setting = await prisma.globalSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });

    revalidatePath("/");
    revalidatePath("/shop");
    return NextResponse.json({ success: true, setting });
  } catch (err) {
    console.error("Admin save setting error:", err);
    return NextResponse.json({ error: "Failed to save setting" }, { status: 500 });
  }
}
