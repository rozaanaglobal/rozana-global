import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { sendOrderConfirmationEmail } from "@/lib/resend";

export async function POST(request: Request) {
  const bodyText = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  // Verify signature if webhook secret is configured
  if (webhookSecret && signature) {
    const isValid = verifyWebhookSignature(bodyText, signature, webhookSecret);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }
  }

  try {
    const payload = JSON.parse(bodyText);
    const event = payload.event;

    // Handle order.paid or payment.captured
    if (event === "order.paid" || event === "payment.captured") {
      const paymentEntity = payload.payload.payment?.entity;
      const razorpayOrderId = paymentEntity?.order_id;
      const razorpayPaymentId = paymentEntity?.id;

      if (razorpayOrderId) {
        // Find order linked to this Razorpay Order ID
        const order = await prisma.order.findFirst({
          where: {
            OR: [
              { razorpayOrderId: razorpayOrderId },
              { razorpayOrderId: paymentEntity.notes?.razorpay_order_id }
            ]
          },
          include: {
            items: true,
            payments: true,
          }
        });

        if (order && order.paymentStatus !== "PAID") {
          // Update order status
          await prisma.order.update({
            where: { id: order.id },
            data: {
              paymentStatus: "PAID",
              orderStatus: "PAID",
              razorpayPaymentId: razorpayPaymentId,
            },
          });

          // Check if payment log already exists
          const hasPayment = order.payments.some((p) => p.txId === razorpayPaymentId);
          if (!hasPayment) {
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
          }

          // Email items summary
          const itemsSummary = order.items
            .map((item) => `${item.quantity} x ${item.name} (${item.packWeight} ${item.weightUnit})`)
            .join(", ");

          // Send confirmation email
          await sendOrderConfirmationEmail({
            email: order.email,
            customerName: order.customerName,
            orderId: order.id,
            totalINR: order.totalINR,
            itemsSummary,
          });
        }
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (err) {
    console.error("Razorpay Webhook handler error:", err);
    return NextResponse.json({ error: "Webhook event processing failed" }, { status: 500 });
  }
}
