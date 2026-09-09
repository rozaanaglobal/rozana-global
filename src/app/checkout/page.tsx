"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Script from "next/script";
import {
  CreditCard,
  MessageSquare,
  ShoppingBag,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  Truck,
  MapPin,
  CheckCircle2,
  Lock,
  ChevronDown,
} from "lucide-react";
import { useShop, getCartItemPrice } from "@/context/ShopContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const {
    currency,
    cart,
    getCartSubtotal,
    getCartCount,
    clearCart,
    addToast,
    appliedPromo,
  } = useShop();

  const router = useRouter();
  const cartCount = getCartCount();
  const { inr: subtotalINR, kwd: subtotalKWD } = getCartSubtotal();

  // Tiered delivery charges based on INR subtotal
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
  const deliveryChargeINR = getDeliveryChargeINR(subtotalINR);
  const deliveryChargeKWD = Number((deliveryChargeINR / 275.5).toFixed(3));

  const totalINR = Math.max(0, subtotalINR + deliveryChargeINR - (appliedPromo?.discountAmountINR || 0));
  const totalKWD = Math.max(0, subtotalKWD + deliveryChargeKWD - (appliedPromo?.discountAmountKWD || 0));

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [country, setCountry] = useState("India");
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "WHATSAPP">("WHATSAPP");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Redirect if cart is empty
  useEffect(() => {
    if (cartCount === 0 && !isLoading) {
      router.push("/cart");
    }
  }, [cartCount, router, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    if (!name || !phone || !address) {
      setErrorMsg("Please fill out all required shipping fields.");
      setIsLoading(false);
      return;
    }

    try {
      // 1. Create order on the server
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          phone,
          email,
          address,
          country,
          items: cart,
          paymentMethod,
          promoCode: appliedPromo?.code,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to process checkout order.");
      }

      const orderId = data.orderId;

      // 2. Handle payment method flow
      if (paymentMethod === "WHATSAPP") {
        // Express WhatsApp checkout - redirect directly to WhatsApp with full invoice details
        let text = `Hi Rozana Global! I just placed an order:\n\n`;
        text += `*Order ID:* #${orderId.slice(-6).toUpperCase()}\n`;
        text += `*Customer:* ${name}\n`;
        text += `*Phone:* ${phone}\n`;
        if (email) text += `*Email:* ${email}\n`;
        text += `*Address:* ${address}\n`;
        text += `*Country:* ${country}\n\n`;
        text += `*Items Ordered:*\n`;
        cart.forEach((item) => {
          const prices = getCartItemPrice(item);
          const w = item.selectedWeight !== undefined ? item.selectedWeight : (item.product?.packWeight ?? "");
          const u = item.selectedUnit || (item.product?.weightUnit ?? "");
          const price = prices.priceINR * item.quantity;
          text += `• ${item.quantity} x ${item.product?.name || "Product"} (${w} ${u}) - ₹${price.toLocaleString("en-IN")}\n`;
        });
        text += `\nSubtotal: ₹${subtotalINR.toLocaleString("en-IN")}`;
        text += `\nDelivery & Packing: ₹${deliveryChargeINR.toLocaleString("en-IN")}`;
        if (appliedPromo) {
          text += `\nPromo (${appliedPromo.code}): -₹${appliedPromo.discountAmountINR.toLocaleString("en-IN")}`;
        }
        text += `\n*Total Due:* ₹${totalINR.toLocaleString("en-IN")}\n\n`;
        text += `Please verify this order and share payment details. Thank you!`;

        const whatsappUrl = `https://wa.me/916300859856?text=${encodeURIComponent(text)}`;
        clearCart();
        window.location.href = whatsappUrl;
        return;
      }

      // Razorpay Checkout flow
      if (!window.Razorpay) {
        throw new Error("Razorpay SDK failed to load. Please try checking out via WhatsApp.");
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_placeholder_id",
        amount: data.razorpayOrder.amount,
        currency: data.razorpayOrder.currency,
        name: "Rozana Global",
        description: "Gourmet Dry Fruits & Dates Checkout",
        order_id: data.razorpayOrder.id,
        handler: async function (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
          setIsLoading(true);
          try {
            // Verify payment signature
            const verifyRes = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();

            if (!verifyRes.ok) {
              throw new Error(verifyData.error || "Payment signature verification failed.");
            }

            clearCart();
            addToast("Payment successful! Order confirmed.", "success");
            router.push(`/checkout/success?orderId=${orderId}&method=razorpay`);
          } catch (verifyErr: unknown) {
            console.error("Signature verification error:", verifyErr);
            const msg = verifyErr instanceof Error ? verifyErr.message : "Failed to confirm payment status.";
            setErrorMsg(msg);
            setIsLoading(false);
          }
        },
        prefill: {
          name: name,
          email: email,
          contact: phone,
        },
        theme: {
          color: "#7A1C26", // Deep Regal Maroon branding
        },
        modal: {
          ondismiss: function () {
            setIsLoading(false);
            addToast("Payment window closed.", "info");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err: unknown) {
      console.error("Checkout process failure:", err);
      const msg = err instanceof Error ? err.message : "Checkout failed. Please try again.";
      setErrorMsg(msg);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-800 font-sans relative selection:bg-[#7A1C26]/15">
      {/* Razorpay Script Injection */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-20 md:pt-28 pb-20">
        {/* Back Link & Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500 hover:text-[#7A1C26] transition-colors py-1.5 px-3 rounded-full hover:bg-stone-100/80"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Cart
          </Link>

          <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium">
            <Lock className="h-3.5 w-3.5 text-[#267A35]" />
            <span>256-bit Encrypted Checkout</span>
          </div>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="h-2 w-2 rounded-full bg-[#7A1C26]"></span>
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#7A1C26]">Step 2 of 2</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">Secure Checkout</h1>
          <p className="text-sm text-stone-500 mt-1">
            Enter your delivery details to complete your order
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl flex items-center gap-3">
            <span className="size-2 rounded-full bg-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Shipping Form & Payment Method */}
          <div className="lg:col-span-7 space-y-6">
            {/* Shipping Card */}
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
                <div className="size-10 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 flex items-center justify-center text-[#7A1C26]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-stone-900">Shipping Details</h2>
                  <p className="text-xs text-stone-500">Where should we deliver your parcel?</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
                    Customer Name <span className="text-[#7A1C26]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-4 py-3 bg-stone-50/80 border border-stone-200 rounded-xl text-sm font-medium text-stone-900 placeholder:text-stone-400 placeholder:font-normal focus:bg-white focus:border-[#7A1C26] focus:ring-2 focus:ring-[#7A1C26]/10 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
                    Phone Number <span className="text-[#7A1C26]">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 99999 99999"
                    className="w-full px-4 py-3 bg-stone-50/80 border border-stone-200 rounded-xl text-sm font-medium text-stone-900 placeholder:text-stone-400 placeholder:font-normal focus:bg-white focus:border-[#7A1C26] focus:ring-2 focus:ring-[#7A1C26]/10 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
                  Email Address <span className="text-stone-400 text-[10px] font-normal normal-case">(Optional, for invoice)</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 bg-stone-50/80 border border-stone-200 rounded-xl text-sm font-medium text-stone-900 placeholder:text-stone-400 placeholder:font-normal focus:bg-white focus:border-[#7A1C26] focus:ring-2 focus:ring-[#7A1C26]/10 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
                  Delivery Address <span className="text-[#7A1C26]">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat No., Street, Landmark, City & Pincode"
                  className="w-full px-4 py-3 bg-stone-50/80 border border-stone-200 rounded-xl text-sm font-medium text-stone-900 placeholder:text-stone-400 placeholder:font-normal focus:bg-white focus:border-[#7A1C26] focus:ring-2 focus:ring-[#7A1C26]/10 outline-none transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
                    Destination Country <span className="text-[#7A1C26]">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full appearance-none px-4 py-3 bg-stone-50/80 border border-stone-200 rounded-xl text-sm font-medium text-stone-900 focus:bg-white focus:border-[#7A1C26] focus:ring-2 focus:ring-[#7A1C26]/10 outline-none transition-all cursor-pointer pr-10"
                    >
                      <option value="India">India (Domestic Express)</option>
                      <option value="Kuwait">Kuwait (GCC International)</option>
                      <option value="Other">Other Global Destination</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-stone-400">
                      <ChevronDown className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method Card */}
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
                <div className="size-10 rounded-2xl bg-[#E6EDE5]/80 border border-[#1B3B22]/15 flex items-center justify-center text-[#267A35]">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-stone-900">Payment Option</h2>
                  <p className="text-xs text-stone-500">Choose how you wish to finalize your order</p>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                {/* WhatsApp Option */}
                <label
                  onClick={() => setPaymentMethod("WHATSAPP")}
                  className={`flex items-start gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    paymentMethod === "WHATSAPP"
                      ? "border-[#267A35] bg-[#E6EDE5]/30 shadow-xs"
                      : "border-stone-200/80 bg-stone-50/40 hover:border-stone-300"
                  }`}
                >
                  <div className="pt-0.5">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "WHATSAPP"}
                      onChange={() => setPaymentMethod("WHATSAPP")}
                      className="size-4 accent-[#267A35] cursor-pointer"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-stone-900 flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-[#267A35]" />
                        Express Order via WhatsApp
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-[#267A35] text-white px-2 py-0.5 rounded-full">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-1.5 leading-relaxed">
                      Your order is logged instantly on our system. A WhatsApp chat opens with full details to easily confirm, track, and pay via UPI, Google Pay, PhonePe, or Bank Transfer.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary Sidebar */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-7 shadow-sm space-y-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <h3 className="text-lg font-bold text-stone-900">Order Summary</h3>
              <span className="text-xs font-semibold text-stone-500 bg-stone-100 px-2.5 py-0.5 rounded-full">
                {cartCount} Items
              </span>
            </div>

            {/* Products List Preview */}
            <div className="divide-y divide-stone-100 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => {
                const prices = getCartItemPrice(item);
                const w = item.selectedWeight !== undefined ? item.selectedWeight : item.product.packWeight;
                const u = item.selectedUnit || item.product.weightUnit;

                return (
                  <div key={`${item.product.id}-${w}-${u}`} className="py-3 flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-lg bg-stone-50 border border-stone-100 overflow-hidden shrink-0">
                      <Image
                        src={item.product.imageUrl || "https://images.unsplash.com/photo-1596708053429-c09cd86a80b4?auto=format&fit=crop&q=80&w=300"}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-grow">
                      <p className="text-xs font-bold text-stone-900 truncate">{item.product.name}</p>
                      <p className="text-[11px] text-stone-400 mt-0.5">
                        {item.quantity} × {w} {u}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-stone-900">
                        {currency === "INR"
                          ? `₹${(prices.priceINR * item.quantity).toLocaleString("en-IN")}`
                          : `KD ${(prices.priceKWD * item.quantity).toFixed(3)}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-3 text-sm pt-4 border-t border-stone-100">
              <div className="flex justify-between items-center text-stone-600">
                <span className="font-medium">Subtotal</span>
                <div className="text-right">
                  <span className="font-bold text-stone-900">
                    {currency === "INR" ? `₹${subtotalINR.toLocaleString("en-IN")}` : `KD ${subtotalKWD.toFixed(3)}`}
                  </span>
                  <span className="text-[11px] text-stone-400 block font-normal">
                    ({currency === "INR" ? `KD ${subtotalKWD.toFixed(3)}` : `₹${subtotalINR.toLocaleString("en-IN")}`})
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center text-stone-600">
                <div className="flex flex-col">
                  <span className="font-medium">Delivery & Packing</span>
                  <span className="text-[10px] text-stone-400">Doorstep courier</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-stone-900">
                    {currency === "INR" ? `₹${deliveryChargeINR}` : `KD ${deliveryChargeKWD.toFixed(3)}`}
                  </span>
                  <span className="text-[11px] text-stone-400 block font-normal">
                    ({currency === "INR" ? `KD ${deliveryChargeKWD.toFixed(3)}` : `₹${deliveryChargeINR}`})
                  </span>
                </div>
              </div>

              {/* Promo Code Discount */}
              {appliedPromo && (
                <div className="flex justify-between items-center pt-2 text-[#267A35] border-t border-stone-100">
                  <span className="font-semibold text-xs uppercase flex items-center gap-1">
                    Promo: {appliedPromo.code}
                  </span>
                  <span className="font-bold">
                    -{currency === "INR" ? `₹${appliedPromo.discountAmountINR.toLocaleString("en-IN")}` : `KD ${appliedPromo.discountAmountKWD.toFixed(3)}`}
                  </span>
                </div>
              )}

              {/* Total Row */}
              <div className="pt-4 border-t border-stone-200/90 flex justify-between items-baseline">
                <div>
                  <span className="text-base font-bold text-stone-900 block">Total Amount Due</span>
                  <span className="text-[10px] text-stone-400">All inclusive</span>
                </div>
                <div className="text-right">
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#7A1C26]">
                    {currency === "INR" ? `₹${totalINR.toLocaleString("en-IN")}` : `KD ${totalKWD.toFixed(3)}`}
                  </p>
                  <p className="text-xs font-medium text-stone-500 mt-0.5">
                    ({currency === "INR" ? `KD ${totalKWD.toFixed(3)}` : `₹${totalINR.toLocaleString("en-IN")}`})
                  </p>
                </div>
              </div>
            </div>

            {/* Action Submit Button */}
            <button
              type="submit"
              disabled={isLoading || cartCount === 0}
              className="w-full py-4 px-6 bg-[#267A35] hover:bg-[#1e612a] text-white font-semibold text-sm rounded-xl transition-all duration-300 shadow-sm hover:shadow-md flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Confirming Order...
                </>
              ) : (
                <>
                  <MessageSquare className="h-4.5 w-4.5" /> Order & Open WhatsApp
                </>
              )}
            </button>

            {/* Trust and Safety badges */}
            <div className="pt-4 border-t border-stone-100 space-y-2">
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <ShieldCheck className="h-4 w-4 text-[#267A35] shrink-0" />
                <span>100% Genuine, Fresh Gourmet Imports</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <Truck className="h-4 w-4 text-[#7A1C26] shrink-0" />
                <span>Express courier tracking via TGSRTC / APSRTC</span>
              </div>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
