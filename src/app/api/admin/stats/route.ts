import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const ordersCount = await prisma.order.count();
    const productsCount = await prisma.product.count();

    const paidOrders = await prisma.order.findMany({
      where: { paymentStatus: "PAID" },
      select: { totalINR: true },
    });

    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalINR, 0);

    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      stats: {
        ordersCount,
        productsCount,
        totalRevenue,
      },
      recentOrders,
    });
  } catch (err) {
    console.error("Admin stats route error:", err);
    return NextResponse.json({ error: "Failed to fetch dashboard stats" }, { status: 500 });
  }
}
