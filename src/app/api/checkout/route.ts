import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { razorpay } from "@/lib/razorpay";

// Very basic in-memory rate limiting map for checkout API
const ipRequestCount = new Map<string, { count: number; firstRequestTime: number }>();
const LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 5; // max 5 checkouts per IP per minute

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const requestInfo = ipRequestCount.get(ip);

  if (!requestInfo) {
    ipRequestCount.set(ip, { count: 1, firstRequestTime: now });
    return false;
  }

  if (now - requestInfo.firstRequestTime > LIMIT_WINDOW) {
    ipRequestCount.set(ip, { count: 1, firstRequestTime: now });
    return false;
  }

  requestInfo.count += 1;
  if (requestInfo.count > MAX_REQUESTS) {
    return true;
  }
  return false;
}

export async function POST(request: Request) {
  // Rate Limit check
  const ip = request.headers.get("x-forwarded-for") || "local";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please try again in a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const { customerName, phone, email, address, country, items, paymentMethod, promoCode } = body;

    // Server-side validation & sanitization
    if (!customerName || typeof customerName !== "string" || customerName.trim().length < 2) {
      return NextResponse.json({ error: "Invalid customer name" }, { status: 400 });
    }
    if (!phone || typeof phone !== "string" || phone.trim().length < 8) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
    }
    if (email && (typeof email !== "string" || !email.includes("@"))) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    if (!address || typeof address !== "string" || address.trim().length < 10) {
      return NextResponse.json({ error: "Invalid address details" }, { status: 400 });
    }
    if (!country || !["India", "Kuwait", "Other"].includes(country)) {
      return NextResponse.json({ error: "Invalid country selection" }, { status: 400 });
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Your shopping cart is empty" }, { status: 400 });
    }

    const sanitizedCustomerName = customerName.trim();
    const sanitizedPhone = phone.trim();
    const sanitizedEmail = email && typeof email === "string" ? email.trim().toLowerCase() : "";
    const sanitizedAddress = address.trim();

    // Fetch product details from DB to calculate total prices securely on the server
    let computedSubtotalINR = 0;
    let computedSubtotalKWD = 0;
    const dbItemsToCreate = [];

    for (const cartItem of items) {
      let dbProduct = await prisma.product.findUnique({
        where: { id: cartItem.product.id },
      });

      // Fallback: if ID not found (stale cart), try matching by name
      if (!dbProduct) {
        dbProduct = await prisma.product.findFirst({
          where: { name: cartItem.product.name, isActive: true },
        });
      }

      if (!dbProduct || !dbProduct.isActive) {
        return NextResponse.json(
          { error: `Product ${cartItem.product.name} is no longer available.` },
          { status: 400 }
        );
      }

      const qty = Math.max(1, Math.floor(Number(cartItem.quantity)));
      
      // Securely resolve variant details
      let itemPriceINR = dbProduct.priceINR;
      let itemPriceKWD = dbProduct.priceKWD;
      let itemWeight = dbProduct.packWeight;
      let itemUnit = dbProduct.weightUnit;

      const selectedWeight = cartItem.selectedWeight;
      const selectedUnit = cartItem.selectedUnit;

      if (selectedWeight !== undefined && selectedUnit && dbProduct.variants) {
        const variantsArray = Array.isArray(dbProduct.variants) ? dbProduct.variants : [];
        type VariantType = { packWeight: number; weightUnit: string; priceINR: number; priceKWD: number };
        const variant = (variantsArray as unknown as VariantType[]).find(
          (v) => v.packWeight === selectedWeight && v.weightUnit === selectedUnit
        );
        if (variant) {
          itemPriceINR = variant.priceINR;
          itemPriceKWD = variant.priceKWD;
          itemWeight = variant.packWeight;
          itemUnit = variant.weightUnit;
        }
      }

      computedSubtotalINR += itemPriceINR * qty;
      computedSubtotalKWD += itemPriceKWD * qty;

      dbItemsToCreate.push({
        productId: dbProduct.id,
        name: dbProduct.name,
        quantity: qty,
        priceINR: itemPriceINR,
        priceKWD: itemPriceKWD,
        packWeight: itemWeight,
        weightUnit: itemUnit,
      });
    }

    // Tiered delivery charges based on computed INR subtotal
    const getDeliveryChargeINR = (subtotal: number): number => {
      if (subtotal <= 0) return 0;
      if (subtotal < 4000) return 380;
      if (subtotal < 5000) return 425;
      if (subtotal < 5500) return 485;
      if (subtotal < 7500) return 525;
      if (subtotal < 9500) return 585;
      if (subtotal < 12500) return 650;
      if (subtotal <= 16000) return 800;
      return 1200;
    };
    const deliveryChargeINR = getDeliveryChargeINR(computedSubtotalINR);
    const deliveryChargeKWD = Number((deliveryChargeINR / 275.5).toFixed(3));

    // Promo Code Logic
    let discountAmountINR = 0;
    let promoCodeId = null;

    if (promoCode && typeof promoCode === "string") {
      const dbPromo = await prisma.promoCode.findUnique({
        where: { code: promoCode.toUpperCase() },
      });

      if (
        dbPromo &&
        dbPromo.isActive &&
        (!dbPromo.expiresAt || new Date(dbPromo.expiresAt) > new Date()) &&
        (dbPromo.usageLimit === null || dbPromo.usageCount < dbPromo.usageLimit) &&
        computedSubtotalINR >= dbPromo.minOrderValueINR
      ) {
        if (dbPromo.discountType === "PERCENTAGE") {
          discountAmountINR = (computedSubtotalINR * dbPromo.discountValue) / 100;
          if (dbPromo.maxDiscountINR && discountAmountINR > dbPromo.maxDiscountINR) {
            discountAmountINR = dbPromo.maxDiscountINR;
          }
        } else if (dbPromo.discountType === "FLAT_INR") {
          discountAmountINR = dbPromo.discountValue;
        }

        if (discountAmountINR > computedSubtotalINR) {
          discountAmountINR = computedSubtotalINR;
        }

        promoCodeId = dbPromo.id;

        // Increment usage count for the promo code
        await prisma.promoCode.update({
          where: { id: dbPromo.id },
          data: { usageCount: { increment: 1 } },
        });
      }
    }

    const discountAmountKWD = Number((discountAmountINR / 275.5).toFixed(3));

    let totalINR = computedSubtotalINR + deliveryChargeINR - discountAmountINR;
    let totalKWD = computedSubtotalKWD + deliveryChargeKWD - discountAmountKWD;

    if (totalINR < 0) totalINR = 0;
    if (totalKWD < 0) totalKWD = 0;

    // Create Order in database in PENDING status
    const order = await prisma.order.create({
      data: {
        customerName: sanitizedCustomerName,
        phone: sanitizedPhone,
        email: sanitizedEmail,
        address: sanitizedAddress,
        country,
        subtotalINR: computedSubtotalINR,
        subtotalKWD: computedSubtotalKWD,
        deliveryCharge: deliveryChargeINR,
        discountAmountINR,
        discountAmountKWD,
        totalINR,
        totalKWD,
        promoCodeId,
        paymentStatus: "PENDING",
        orderStatus: "PENDING",
        items: {
          create: dbItemsToCreate,
        },
      },
    });

    // Handle payment creation depending on selection
    if (paymentMethod === "WHATSAPP" || paymentMethod === "COD") {
      // WhatsApp or COD orders bypass Razorpay
      await prisma.payment.create({
        data: {
          orderId: order.id,
          status: "PENDING",
          method: paymentMethod,
          amount: totalINR,
          currency: "INR",
        },
      });

      return NextResponse.json({
        success: true,
        orderId: order.id,
        paymentMethod: paymentMethod,
        message: "Order logged successfully.",
      });
    }

    // Razorpay checkout creation
    try {
      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totalINR * 100), // amount in paise
        currency: "INR",
        receipt: order.id,
      });

      // Link Razorpay Order ID to the DB Order
      await prisma.order.update({
        where: { id: order.id },
        data: {
          razorpayOrderId: razorpayOrder.id,
        },
      });

      return NextResponse.json({
        success: true,
        orderId: order.id,
        paymentMethod: "RAZORPAY",
        razorpayOrder: {
          id: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
        },
      });
    } catch (rzpErr) {
      console.error("Razorpay Order creation failed:", rzpErr);
      return NextResponse.json(
        { error: "Payment gateway initialization failed. Please contact us via WhatsApp." },
        { status: 500 }
      );
    }
  } catch (err) {
    console.error("Checkout process failed:", err);
    return NextResponse.json({ error: "Failed to process checkout" }, { status: 500 });
  }
}
