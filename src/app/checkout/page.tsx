"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { CreditCard, MessageSquare, ShoppingBag, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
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
        text += `*Address:* ${address}\n\n`;
        text += `*Items Ordered:*\n`;
        cart.forEach((item) => {
          const prices = getCartItemPrice(item);
          const w = item.selectedWeight !== undefined ? item.selectedWeight : (item.product?.packWeight ?? "");
          const u = item.selectedUnit || (item.product?.weightUnit ?? "");
          const price = prices.priceINR * item.quantity;
          text += `- ${item.quantity} x ${item.product?.name || "Product"} (${w} ${u}) - ₹${price.toLocaleString("en-IN")}\n`;
        });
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
        description: "Gourmet Foods Checkout",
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
          color: "#3C2A21", // Dark Brown branding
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
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-brown font-sans relative">
      <div className="grain absolute inset-0 pointer-events-none"></div>
      {/* Razorpay Script Injection */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 md:pt-32">
        
        {/* Back Link */}
        <div className="mb-6">
          <Link href="/cart" className="text-[10px] font-bold text-brand-brown/60 hover:text-brand-gold transition-colors inline-flex items-center gap-1.5 font-display tracking-widest uppercase">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Cart
          </Link>
        </div>

        <h1 className="font-heading text-4xl sm:text-5xl font-black uppercase tracking-wider mb-8 text-center md:text-left">Secure Checkout</h1>

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-950/15 border-2 border-red-700/40 text-red-800 text-sm rounded-none font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Shipping Form */}
          <div className="lg:col-span-7 bg-brand-cream border-[3px] border-brand-brown p-6 md:p-8 rounded-none shadow-[6px_6px_0px_0px_var(--brand-gold)] space-y-6">
            <h3 className="font-heading text-xl font-black uppercase tracking-wider pb-3 border-b-2 border-brand-brown">Shipping Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-brand-brown/70 uppercase tracking-widest mb-2 font-display">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-4 py-2.5 bg-brand-cream border-[3px] border-brand-brown rounded-none text-sm font-bold placeholder-brand-brown/30 focus:outline-none focus:bg-brand-beige"
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold text-brand-brown/70 uppercase tracking-widest mb-2 font-display">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 99999 99999"
                  className="w-full px-4 py-2.5 bg-brand-cream border-[3px] border-brand-brown rounded-none text-sm font-bold placeholder-brand-brown/30 focus:outline-none focus:bg-brand-beige"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-brand-brown/70 uppercase tracking-widest mb-2 font-display">Email Address (Optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com (optional)"
                className="w-full px-4 py-2.5 bg-brand-cream border-[3px] border-brand-brown rounded-none text-sm font-bold placeholder-brand-brown/30 focus:outline-none focus:bg-brand-beige"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-brand-brown/70 uppercase tracking-widest mb-2 font-display">Delivery Address *</label>
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address, Flat/House number, City, Pincode"
                className="w-full px-4 py-2.5 bg-brand-cream border-[3px] border-brand-brown rounded-none text-sm font-bold placeholder-brand-brown/30 focus:outline-none focus:bg-brand-beige"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-brand-brown/70 uppercase tracking-widest mb-2 font-display">Country *</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-2.5 bg-brand-cream border-[3px] border-brand-brown rounded-none text-sm font-bold focus:outline-none focus:bg-brand-beige cursor-pointer"
                >
                  <option value="India">India</option>
                  <option value="Kuwait">Kuwait</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="pt-4 space-y-4">
              <h4 className="font-heading text-lg font-black uppercase tracking-wider pb-3 border-b-2 border-brand-brown">Payment Method</h4>
              
              <div className="space-y-3">
                {/* Razorpay Toggle (Temporarily Hidden) */}
                {/* 
                <label className={\`flex items-start gap-3 p-4 bg-brand-cream border-[3px] border-brand-brown rounded-none cursor-pointer transition-all ${
                  paymentMethod === "RAZORPAY" ? "shadow-[3px_3px_0_0_var(--brand-gold)]" : "opacity-60"
                }\`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "RAZORPAY"}
                    onChange={() => setPaymentMethod("RAZORPAY")}
                    className="mt-1 accent-brand-brown cursor-pointer"
                  />
                  <div>
                    <span className="text-sm font-black uppercase tracking-wider font-heading flex items-center gap-1.5"><CreditCard className="h-4.5 w-4.5 text-brand-gold" /> Pay via Razorpay (INR Only)</span>
                    <p className="text-xs text-brand-brown/75 mt-1 leading-relaxed font-semibold">
                      Instant online payment using Credit/Debit Cards, UPI, NetBanking, and popular Wallets.
                    </p>
                  </div>
                </label>
                */}

                {/* WhatsApp Toggle */}
                <label className={`flex items-start gap-3 p-4 bg-brand-cream border-[3px] border-brand-brown rounded-none cursor-pointer transition-all ${
                  paymentMethod === "WHATSAPP" ? "shadow-[3px_3px_0_0_var(--brand-green)]" : "opacity-60"
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "WHATSAPP"}
                    onChange={() => setPaymentMethod("WHATSAPP")}
                    className="mt-1 accent-brand-green cursor-pointer"
                  />
                  <div>
                    <span className="text-sm font-black uppercase tracking-wider font-heading flex items-center gap-1.5 text-brand-green"><MessageSquare className="h-4.5 w-4.5" /> Express Order via WhatsApp</span>
                    <p className="text-xs text-brand-brown/75 mt-1 leading-relaxed font-semibold">
                      Bypass online payment gateway. Order is logged instantly, and direct chat opens to coordinate manual cash/bank transfers.
                    </p>
                  </div>
                </label>
              </div>
            </div>

          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-5 bg-brand-cream border-[3px] border-brand-brown p-6 rounded-none shadow-[6px_6px_0px_0px_var(--brand-gold)] space-y-6">
            <h3 className="font-heading text-xl font-black uppercase tracking-wider pb-3 border-b-2 border-brand-brown">Order Summary</h3>
            
            {/* Products List */}
            <div className="divide-y-2 divide-brand-brown/10 max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => {
                const prices = getCartItemPrice(item);
                const w = item.selectedWeight !== undefined ? item.selectedWeight : item.product.packWeight;
                const u = item.selectedUnit || item.product.weightUnit;
                return (
                  <div key={`${item.product.id}-${w}-${u}`} className="py-3 flex justify-between gap-3 text-sm">
                    <div className="min-w-0 flex-grow">
                      <p className="font-heading font-black uppercase text-brand-brown truncate">{item.product.name}</p>
                      <p className="text-xs font-bold text-brand-brown/50 mt-0.5">
                        {item.quantity} x {w} {u}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold">
                        {currency === "INR"
                          ? `₹${(prices.priceINR * item.quantity).toLocaleString("en-IN")}`
                          : `KD ${(prices.priceKWD * item.quantity).toFixed(3)}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Calculations */}
            <div className="pt-4 border-t-2 border-brand-brown space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-brand-brown/65 font-bold">Subtotal</span>
                <div className="text-right">
                  <p className="font-bold">
                    {currency === "INR" ? `₹${subtotalINR.toLocaleString("en-IN")}` : `KD ${subtotalKWD.toFixed(3)}`}
                  </p>
                  <p className="text-[10px] text-brand-brown/50 font-medium">
                    ({currency === "INR" ? `KD ${subtotalKWD.toFixed(3)}` : `₹${subtotalINR.toLocaleString("en-IN")}`})
                  </p>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-brown/65 font-bold">Delivery & Packing Charge</span>
                <div className="text-right">
                  <p className="font-bold">
                    {currency === "INR" ? `₹${deliveryChargeINR}` : `KD ${deliveryChargeKWD.toFixed(3)}`}
                  </p>
                  <p className="text-[10px] text-brand-brown/50 font-medium">
                    ({currency === "INR" ? `KD ${deliveryChargeKWD.toFixed(3)}` : `₹${deliveryChargeINR}`})
                  </p>
                </div>
              </div>
              
              {/* Promo Code Display */}
              {appliedPromo && (
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <span className="text-brand-green font-bold flex items-center gap-1">
                      Promo Code <span className="uppercase bg-brand-green text-brand-cream px-1.5 py-0.5 text-[10px] rounded-none">{appliedPromo.code}</span>
                    </span>
                  </div>
                  <div className="text-right text-brand-green">
                    <p className="font-bold">
                      -{currency === "INR" ? `₹${appliedPromo.discountAmountINR.toLocaleString("en-IN")}` : `KD ${appliedPromo.discountAmountKWD.toFixed(3)}`}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-start pt-4 border-t-[3px] border-brand-brown">
                <span className="text-base font-extrabold uppercase tracking-wide">Total Amount Due</span>
                <div className="text-right">
                  <p className="text-2xl font-black font-heading text-brand-green">
                    {currency === "INR" ? `₹${totalINR.toLocaleString("en-IN")}` : `KD ${totalKWD.toFixed(3)}`}
                  </p>
                  <p className="text-xs text-brand-brown/65 font-bold">
                    ({currency === "INR" ? `KD ${totalKWD.toFixed(3)}` : `₹${totalINR.toLocaleString("en-IN")}`})
                  </p>
                </div>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              type="submit"
              disabled={isLoading || cartCount === 0}
              className={`w-full py-4 border-[3px] border-brand-brown font-display tracking-widest text-sm uppercase rounded-none transition-all duration-200 active:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer bg-brand-green hover:bg-[#153017] text-brand-cream shadow-[4px_4px_0_0_var(--brand-brown)] disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Processing Order...
                </>
              ) : (
                <>
                  <MessageSquare className="h-4.5 w-4.5" /> Order & Open WhatsApp
                </>
              )}
            </button>
          </div>

        </form>
      </main>

      <Footer />
    </div>
  );
}
