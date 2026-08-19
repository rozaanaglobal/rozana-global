import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const promocodes = await prisma.promoCode.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, promocodes });
  } catch (error) {
    console.error("Fetch promocodes error:", error);
    return NextResponse.json({ error: "Failed to fetch promocodes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, discountType, discountValue, minOrderValueINR, maxDiscountINR, usageLimit, expiresAt, isActive } = body;

    if (!code || !discountType || typeof discountValue !== "number") {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const newCode = await prisma.promoCode.create({
      data: {
        code: code.toUpperCase().trim(),
        discountType,
        discountValue,
        minOrderValueINR: minOrderValueINR || 0,
        maxDiscountINR: maxDiscountINR || null,
        usageLimit: usageLimit || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ success: true, promocode: newCode });
  } catch (error: unknown) {
    console.error("Create promocode error:", error);
    if (typeof error === "object" && error !== null && "code" in error && (error as { code: string }).code === "P2002") {
      return NextResponse.json({ error: "Promo code already exists" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create promo code" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, code, discountType, discountValue, minOrderValueINR, maxDiscountINR, usageLimit, expiresAt, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing promocode ID" }, { status: 400 });
    }

    const updated = await prisma.promoCode.update({
      where: { id },
      data: {
        code: code ? code.toUpperCase().trim() : undefined,
        discountType,
        discountValue,
        minOrderValueINR: minOrderValueINR !== undefined ? minOrderValueINR : undefined,
        maxDiscountINR: maxDiscountINR !== undefined ? maxDiscountINR : undefined,
        usageLimit: usageLimit !== undefined ? usageLimit : undefined,
        expiresAt: expiresAt !== undefined ? (expiresAt ? new Date(expiresAt) : null) : undefined,
        isActive: isActive !== undefined ? isActive : undefined,
      },
    });

    return NextResponse.json({ success: true, promocode: updated });
  } catch (error) {
    console.error("Update promocode error:", error);
    return NextResponse.json({ error: "Failed to update promo code" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing promocode ID" }, { status: 400 });
    }

    await prisma.promoCode.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Promo code deleted" });
  } catch (error) {
    console.error("Delete promocode error:", error);
    return NextResponse.json({ error: "Failed to delete promo code" }, { status: 500 });
  }
}
