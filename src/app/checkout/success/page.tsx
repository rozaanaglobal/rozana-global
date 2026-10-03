"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MessageSquare, ShoppingBag, PhoneCall, AlertTriangle, Printer } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface OrderDetail {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  totalINR: number;
  paymentStatus: string;
  items: Array<{
    name: string;
    quantity: number;
    packWeight: number;
    weightUnit: string;
    priceINR: number;
  }>;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const method = searchParams.get("method") || "razorpay";

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch order details for order confirmation card
  useEffect(() => {
    if (!orderId) {
      queueMicrotask(() => {
        setError("No order ID provided.");
        setLoading(false);
      });
      return;
    }

    // Since this is a public success page, we fetch basic summary of the order
    // to build the invoice summary and WhatsApp template.
    fetch(`/api/orders/public?orderId=${orderId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Order not found");
        return res.json();
      })
      .then((data) => {
        setOrder(data.order);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading order detail:", err);
        setError("Unable to retrieve order details, but your order is registered.");
        setLoading(false);
      });
  }, [orderId]);

  const handlePrint = () => {
    window.print();
  };

  const getWhatsAppLink = () => {
    if (!order) return "";
    const totalPacks = order.items.reduce((acc, it) => acc + it.quantity, 0);
    let text = `Hi Rozana Global! I just placed an order:\n\n`;
    text += `*Order ID:* #${order.id.toUpperCase()}\n`;
    text += `*Customer:* ${order.customerName}\n`;
    text += `*Phone:* ${order.phone}\n`;
    text += `*Address:* ${order.address}\n\n`;
    text += `*Total Categories / Items Ordered:* ${order.items.length} (${totalPacks} Packs Total)\n\n`;
    text += `*Ordered Items (${order.items.length} Categories):*\n`;
    order.items.forEach((item, idx) => {
      text += `${idx + 1}. ${item.quantity} x ${item.name} (${item.packWeight} ${item.weightUnit}) - ₹${(item.priceINR * item.quantity).toLocaleString("en-IN")}\n`;
    });
    text += `\n*Total Due:* ₹${order.totalINR.toLocaleString("en-IN")}\n\n`;
    text += `Please verify this order and share payment details. Thank you!`;
    return `https://wa.me/916300859856?text=${encodeURIComponent(text)}`;
  };

  // Auto-redirect to WhatsApp for WhatsApp orders once loaded
  useEffect(() => {
    if (method === "whatsapp" && order) {
      const timer = setTimeout(() => {
        const link = getWhatsAppLink();
        if (link) window.open(link, "_blank");
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [order, method]);

  return (
    <div className="max-w-2xl mx-auto px-4 font-sans text-brand-brown w-full">
      <div className="bg-brand-cream border-[3px] border-brand-brown rounded-none p-6 md:p-10 text-center shadow-[6px_6px_0px_0px_var(--brand-gold)] space-y-6 relative overflow-hidden">
        
        {/* Success Icon */}
        <div className="w-16 h-16 rounded-none border-[3px] border-brand-brown bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto shadow-[2px_2px_0_0_var(--brand-green)]">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-3xl md:text-4xl font-black uppercase tracking-wider">Thank You!</h2>
          <p className="text-sm font-semibold text-brand-brown/70">
            {method === "whatsapp"
              ? "Your order has been registered. Let's finalize it on WhatsApp!"
              : "Your payment was successful and your order is confirmed."}
          </p>
        </div>

        {loading ? (
          <div className="py-6 text-brand-brown/50 text-sm font-bold animate-pulse">Loading invoice details...</div>
        ) : error || !order ? (
          <div className="p-4 bg-amber-50 text-amber-900 border-2 border-brand-brown rounded-none text-xs leading-relaxed flex items-start gap-2 text-left">
            <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">{error || "Order summary unavailable"}</p>
              <p className="mt-1">Please contact India Order Desk at **+91 6300 859 856** with your Order ID: **{orderId}**.</p>
            </div>
          </div>
        ) : (
          method !== "whatsapp" && (
            <div className="text-left bg-brand-cream border-[3px] border-brand-brown p-5 rounded-none text-sm space-y-4 shadow-[3px_3px_0_0_var(--brand-gold)]">
              <div className="flex justify-between border-b-2 border-brand-brown pb-3 font-heading font-black text-xs uppercase tracking-wider text-brand-brown/65">
                <span>Order Receipt</span>
                <span className="text-brand-gold">#{order.id.slice(-6).toUpperCase()}</span>
              </div>
              
              <div className="space-y-1 text-xs font-semibold">
                <p><strong>Customer Name:</strong> {order.customerName}</p>
                <p><strong>Phone:</strong> {order.phone}</p>
                {order.email && <p><strong>Email:</strong> {order.email}</p>}
                <p><strong>Address:</strong> {order.address}</p>
              </div>

              <div className="border-t-2 border-brand-brown/10 pt-3 space-y-2">
                <div className="flex justify-between items-center">
                  <p className="font-heading font-black text-xs text-brand-brown/60 uppercase tracking-wider">
                    Ordered Items ({order.items.length} Categories / Items)
                  </p>
                  <span className="text-[10px] font-bold text-brand-brown/70 bg-brand-gold/20 border border-brand-gold/30 px-2 py-0.5 rounded">
                    {order.items.length} Categories ({order.items.reduce((acc, it) => acc + it.quantity, 0)} Packs)
                  </span>
                </div>
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs font-bold">
                    <span><strong className="text-brand-brown/60 mr-1">{idx + 1}.</strong> {item.quantity} x {item.name} ({item.packWeight} {item.weightUnit})</span>
                    <span>₹{(item.priceINR * item.quantity).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>

              <div className="border-t-2 border-brand-brown pt-3 flex justify-between font-heading font-black text-sm">
                <span>Total Paid/Due</span>
                <span className="text-brand-green">₹{order.totalINR.toLocaleString("en-IN")}</span>
              </div>
            </div>
          )
        )}

        {/* WhatsApp Call To Action */}
        {method === "whatsapp" && order && (
          <div className="p-4 bg-emerald-50 border-2 border-brand-brown rounded-none space-y-4 text-emerald-950 text-sm shadow-[3px_3px_0_0_var(--brand-green)]">
            <p className="leading-relaxed font-semibold">
              We are opening WhatsApp to share your order. If it doesn&apos;t open automatically, please click below to send your invoice to our order desk.
            </p>
            <a
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-brand-green hover:bg-[#153017] text-brand-cream border-[3.5px] border-brand-brown font-display tracking-widest text-xs uppercase rounded-none shadow-[3px_3px_0_0_var(--brand-brown)] flex items-center justify-center gap-2 transition-all active:translate-y-0.5 mx-auto max-w-xs cursor-pointer text-center"
            >
              <MessageSquare className="h-5 w-5" /> Send Invoice on WhatsApp
            </a>
          </div>
        )}

        {/* Action Row */}
        <div className="pt-6 border-t-2 border-brand-brown/10 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={handlePrint}
            className="px-4 py-2 border-[3px] border-brand-brown bg-brand-cream hover:bg-brand-beige text-brand-brown font-display tracking-widest text-xs uppercase rounded-none transition-colors inline-flex items-center gap-1.5 cursor-pointer active:translate-y-0.5 shadow-[2px_2px_0_0_var(--brand-brown)]"
          >
            <Printer className="h-4 w-4" /> Print Invoice
          </button>
          
          <Link
            href="/shop"
            className="px-6 py-2.5 bg-brand-brown hover:bg-brand-gold text-brand-cream border-[3px] border-brand-brown font-display tracking-widest text-xs uppercase rounded-none transition-colors shadow-[2px_2px_0_0_var(--brand-gold)] active:translate-y-0.5 inline-block text-center"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Customer Support Desk */}
        <div className="pt-4 text-xs font-semibold text-brand-brown/50 leading-relaxed">
          Need immediate assistance? Call India Support desk: <a href="tel:+916300859856" className="font-bold underline hover:text-brand-gold text-brand-brown">+91 6300 859 856</a>
        </div>

      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-brown relative">
      <div className="grain absolute inset-0 pointer-events-none"></div>
      <Navbar />
      <main className="flex-grow flex items-center justify-center pt-28 pb-20 md:pt-36">
        <Suspense fallback={
          <div className="text-center font-heading text-lg text-brand-brown/65 animate-pulse font-black uppercase tracking-widest">
            Loading Invoice Receipt...
          </div>
        }>
          <SuccessContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
