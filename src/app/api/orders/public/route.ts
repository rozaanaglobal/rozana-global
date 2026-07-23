import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("orderId");

  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Expose only basic public receipt parameters (no secrets)
    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        customerName: order.customerName,
        phone: order.phone,
        email: order.email,
        address: order.address,
        totalINR: order.totalINR,
        paymentStatus: order.paymentStatus,
        items: order.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          packWeight: item.packWeight,
          weightUnit: item.weightUnit,
          priceINR: item.priceINR,
        })),
      },
    });
  } catch (err) {
    console.error("Public order fetch failed:", err);
    return NextResponse.json({ error: "Failed to retrieve order details" }, { status: 500 });
  }
}
