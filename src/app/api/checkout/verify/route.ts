import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { sendOrderConfirmationEmail } from "@/lib/resend";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json({ error: "Missing verification parameters" }, { status: 400 });
    }

    // Verify signature
    const isValid = verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);

    if (!isValid) {
      // Log payment failure in database
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: "FAILED",
        },
      });

      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    // Find and update the order
    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: "PAID",
        orderStatus: "PAID", // change order status to PAID
        razorpayPaymentId: razorpayPaymentId,
      },
      include: {
        items: true,
      },
    });

    // Create payment entry
    await prisma.payment.create({
      data: {
        orderId: order.id,
        status: "SUCCESS",
        method: "RAZORPAY",
        amount: order.totalINR,
        currency: "INR",
        txId: razorpayPaymentId,
      },
    });

    // Build item summary for confirmation email
    const itemsSummary = order.items
      .map((item) => `${item.quantity} x ${item.name} (${item.packWeight} ${item.weightUnit})`)
      .join(", ");

    // Send confirmation email asynchronously (don't block response)
    sendOrderConfirmationEmail({
      email: order.email,
      customerName: order.customerName,
      orderId: order.id,
      totalINR: order.totalINR,
      itemsSummary,
    }).catch((emailErr) => {
      console.error("Async Order Confirmation Email sending failed:", emailErr);
    });

    return NextResponse.json({
      success: true,
      message: "Payment verified and order confirmed.",
    });
  } catch (err) {
    console.error("Razorpay verification handler failed:", err);
    return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 });
  }
}
