import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { code, cartSubtotalINR } = await request.json();

    if (!code) {
      return NextResponse.json({ error: "No promo code provided" }, { status: 400 });
    }

    const promoCode = await prisma.promoCode.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!promoCode) {
      return NextResponse.json({ error: "Invalid promo code" }, { status: 404 });
    }

    if (!promoCode.isActive) {
      return NextResponse.json({ error: "This promo code is currently inactive" }, { status: 400 });
    }

    if (promoCode.expiresAt && new Date(promoCode.expiresAt) < new Date()) {
      return NextResponse.json({ error: "This promo code has expired" }, { status: 400 });
    }

    if (promoCode.usageLimit !== null && promoCode.usageCount >= promoCode.usageLimit) {
      return NextResponse.json({ error: "This promo code has reached its usage limit" }, { status: 400 });
    }

    if (cartSubtotalINR < promoCode.minOrderValueINR) {
      return NextResponse.json(
        { error: `Minimum order value for this promo code is ₹${promoCode.minOrderValueINR}` },
        { status: 400 }
      );
    }

    // Calculate discount
    let discountAmountINR = 0;
    if (promoCode.discountType === "PERCENTAGE") {
      discountAmountINR = (cartSubtotalINR * promoCode.discountValue) / 100;
      if (promoCode.maxDiscountINR && discountAmountINR > promoCode.maxDiscountINR) {
        discountAmountINR = promoCode.maxDiscountINR;
      }
    } else if (promoCode.discountType === "FLAT_INR") {
      discountAmountINR = promoCode.discountValue;
    }

    // Don't let discount exceed subtotal
    if (discountAmountINR > cartSubtotalINR) {
      discountAmountINR = cartSubtotalINR;
    }

    const discountAmountKWD = Number((discountAmountINR / 275.5).toFixed(3)); // Static rate for now, ideal to fetch from DB if needed but checkout recalculates exactly

    return NextResponse.json({
      success: true,
      promoCode: {
        id: promoCode.id,
        code: promoCode.code,
      },
      discountAmountINR,
      discountAmountKWD,
    });
  } catch (error) {
    console.error("Promo validation error:", error);
    return NextResponse.json({ error: "Failed to validate promo code" }, { status: 500 });
  }
}
