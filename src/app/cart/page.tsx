"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, MessageSquare } from "lucide-react";
import { useShop, getCartItemPrice } from "@/context/ShopContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function CartPage() {
  const {
    currency,
    cart,
    updateQuantity,
    removeFromCart,
    getCartSubtotal,
    getCartCount,
    clearCart,
    addToast,
    appliedPromo,
    setAppliedPromo,
  } = useShop();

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

  const [isClient, setIsClient] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setIsClient(true);
    });
  }, []);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;

    setIsApplyingPromo(true);
    try {
      const res = await fetch("/api/checkout/validate-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoInput,
          cartSubtotalINR: subtotalINR,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAppliedPromo({
          id: data.promoCode.id,
          code: data.promoCode.code,
          discountAmountINR: data.discountAmountINR,
          discountAmountKWD: data.discountAmountKWD,
        });
        addToast(`Promo code ${data.promoCode.code} applied!`, "success");
        setPromoInput("");
      } else {
        addToast(data.error || "Invalid promo code", "error");
      }
    } catch (err) {
      addToast("Failed to validate promo code", "error");
    } finally {
      setIsApplyingPromo(false);
    }
  };

  // Format currency displays
  const formatINR = (val: number) => `₹${val.toLocaleString("en-IN")}`;
  const formatKWD = (val: number) => `KD ${val.toFixed(3)}`;

  // Create WhatsApp cart listing text
  const getWhatsAppCartText = () => {
    let text = "Hi Rozana Global! I want to order:\n";
    cart.forEach((item) => {
      const prices = getCartItemPrice(item);
      const w = item.selectedWeight !== undefined ? item.selectedWeight : item.product.packWeight;
      const u = item.selectedUnit || item.product.weightUnit;
      text += `- ${item.quantity} x ${item.product.name} (${w} ${u}) - ${formatINR(prices.priceINR * item.quantity)}\n`;
    });
    text += `\nSubtotal: ${formatINR(subtotalINR)}`;
    text += `\nDelivery & Pack Charge: ${formatINR(deliveryChargeINR)}`;
    text += `\nTotal: ${formatINR(totalINR)}`;
    return encodeURIComponent(text);
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-brown font-sans relative">
      <div className="grain absolute inset-0 pointer-events-none"></div>
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 md:pt-32">
        <h1 className="font-heading text-4xl sm:text-5xl font-black uppercase tracking-wider mb-8 text-center md:text-left">Your Shopping Cart</h1>

        {cartCount === 0 ? (
          <div className="bg-brand-cream border-[3px] border-brand-brown rounded-none p-12 md:p-16 text-center shadow-[6px_6px_0px_0px_var(--brand-gold)] max-w-2xl mx-auto my-12">
            <div className="w-16 h-16 rounded-none border-[3px] border-brand-brown bg-brand-gold/10 flex items-center justify-center mx-auto mb-6 text-brand-brown">
              <ShoppingBag className="h-8 w-8 stroke-[1.5]" />
            </div>
            <h2 className="font-heading text-2xl font-black uppercase tracking-wider mb-2">Your Cart is Empty</h2>
            <p className="text-sm text-brand-brown/65 mb-8">
              Explore our select dates, luxury chocolates, and premium dry fruits to fill your cart.
            </p>
            <Link
              href="/shop"
              className="px-8 py-4 border-[3px] border-brand-brown bg-brand-brown hover:bg-brand-gold text-brand-cream font-display tracking-widest text-sm uppercase rounded-none transition-all duration-200 active:translate-y-0.5 inline-block cursor-pointer shadow-[4px_4px_0_0_var(--brand-gold)]"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-6">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="bg-brand-cream border-[3px] border-brand-brown rounded-none p-4 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 shadow-[4px_4px_0px_0px_var(--brand-gold)] relative"
                >
                  {/* Thumbnail */}
                  <div className="relative w-20 h-20 bg-brand-beige border-[2.5px] border-brand-brown rounded-none overflow-hidden shrink-0">
                    <Image
                      src={item.product.imageUrl || "https://images.unsplash.com/photo-1596708053429-c09cd86a80b4?auto=format&fit=crop&q=80&w=300"}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Name and weight */}
                  <div className="flex-grow text-center sm:text-left">
                    <Link
                      href={`/product/${item.product.id}`}
                      className="font-heading text-xl font-bold hover:text-brand-gold transition-colors line-clamp-1 block text-brand-brown uppercase"
                    >
                      {item.product.name}
                    </Link>
                    {item.product.teluguName && item.product.teluguName !== item.product.name && (
                      <p className="text-xs text-brand-brown/70 italic font-semibold mt-0.5">
                        {item.product.teluguName}
                      </p>
                    )}
                    <p className="text-xs font-bold text-brand-brown/50 mt-1">
                      Pack Weight: {item.selectedWeight !== undefined ? item.selectedWeight : item.product.packWeight} {item.selectedUnit || item.product.weightUnit}
                    </p>
                  </div>

                  {/* Quantity Actions */}
                  <div className="flex items-center border-[2.5px] border-brand-brown rounded-none overflow-hidden bg-brand-cream shrink-0 shadow-[2px_2px_0_0_var(--brand-gold)]">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedWeight, item.selectedUnit)}
                      className="p-1.5 hover:bg-brand-gold/10 text-brand-brown transition-colors cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedWeight, item.selectedUnit)}
                      className="p-1.5 hover:bg-brand-gold/10 text-brand-brown transition-colors cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Price info */}
                  <div className="text-center sm:text-right shrink-0">
                    {(() => {
                      const prices = getCartItemPrice(item);
                      return (
                        <>
                          <p className="font-bold text-brand-brown">
                            {currency === "INR"
                              ? formatINR(prices.priceINR * item.quantity)
                              : formatKWD(prices.priceKWD * item.quantity)}
                          </p>
                          <p className="text-[10px] text-brand-brown/50 mt-0.5">
                            {currency === "INR"
                              ? `approx. ${formatKWD(prices.priceKWD * item.quantity)}`
                              : `approx. ${formatINR(prices.priceINR * item.quantity)}`}
                          </p>
                          <p className="text-[10px] text-brand-brown/40 font-semibold mt-0.5">
                            {currency === "INR"
                              ? `${formatINR(prices.priceINR)} / unit`
                              : `${formatKWD(prices.priceKWD)} / unit`}
                          </p>
                        </>
                      );
                    })()}
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.product.id, item.selectedWeight, item.selectedUnit)}
                    className="absolute top-4 right-4 sm:static p-2 text-brand-brown/40 hover:text-red-750 sm:hover:bg-transparent rounded-none transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>

                </div>
              ))}
            </div>

            {/* Summary Sidebar */}
            <div className="lg:col-span-4 bg-brand-cream border-[3px] border-brand-brown rounded-none p-6 shadow-[6px_6px_0px_0px_var(--brand-gold)] space-y-6">
              <h3 className="font-heading text-xl font-black uppercase tracking-wider pb-3 border-b-2 border-brand-brown">Order Summary</h3>

              <div className="space-y-3 text-sm">

                {/* Subtotal */}
                <div className="flex justify-between items-start">
                  <span className="text-brand-brown/65 font-bold">Subtotal</span>
                  <div className="text-right">
                    <p className="font-bold">
                      {currency === "INR" ? formatINR(subtotalINR) : formatKWD(subtotalKWD)}
                    </p>
                    <p className="text-[10px] text-brand-brown/50 font-medium">
                      ({currency === "INR" ? formatKWD(subtotalKWD) : formatINR(subtotalINR)})
                    </p>
                  </div>
                </div>

                {/* Delivery */}
                <div className="flex justify-between items-start pt-2 border-t border-brand-gold/5">
                  <span className="text-brand-brown/65 font-bold">Delivery & Packing</span>
                  <div className="text-right">
                    <p className="font-bold">
                      {currency === "INR" ? formatINR(deliveryChargeINR) : formatKWD(deliveryChargeKWD)}
                    </p>
                    <p className="text-[10px] text-brand-brown/50 font-medium">
                      ({currency === "INR" ? formatKWD(deliveryChargeKWD) : formatINR(deliveryChargeINR)})
                    </p>
                  </div>
                </div>

                {/* Promo Code Display */}
                {appliedPromo && (
                  <div className="flex justify-between items-start pt-2 border-t border-brand-gold/5">
                    <div className="flex items-center gap-2">
                      <span className="text-brand-green font-bold flex items-center gap-1">
                        Promo: <span className="uppercase">{appliedPromo.code}</span>
                      </span>
                      <button onClick={() => setAppliedPromo(null)} className="text-xs text-red-600 hover:underline">Remove</button>
                    </div>
                    <div className="text-right text-brand-green">
                      <p className="font-bold">
                        -{currency === "INR" ? formatINR(appliedPromo.discountAmountINR) : formatKWD(appliedPromo.discountAmountKWD)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Promo Code Input */}
                {!appliedPromo && (
                  <form onSubmit={handleApplyPromo} className="pt-2 border-t border-brand-gold/5 flex gap-2">
                    <input
                      type="text"
                      placeholder="Have a Promo Code?"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      className="flex-1 p-2 bg-white border-2 border-brand-brown rounded-none font-bold uppercase text-brand-brown text-xs placeholder:normal-case placeholder:font-normal placeholder:text-brand-brown/40"
                    />
                    <button
                      type="submit"
                      disabled={isApplyingPromo || !promoInput.trim()}
                      className="px-4 py-2 bg-brand-brown text-brand-cream font-bold text-xs uppercase tracking-widest border-2 border-brand-brown hover:bg-brand-gold transition-colors disabled:opacity-50"
                    >
                      Apply
                    </button>
                  </form>
                )}

                {/* Total */}
                <div className="flex justify-between items-start pt-4 border-t-[3px] border-brand-brown text-brand-brown">
                  <span className="text-base font-extrabold uppercase tracking-wide">Estimated Total</span>
                  <div className="text-right">
                    <p className="text-2xl font-black font-heading text-brand-green">
                      {currency === "INR" ? formatINR(totalINR) : formatKWD(totalKWD)}
                    </p>
                    <p className="text-xs text-brand-brown/65 font-bold">
                      ({currency === "INR" ? formatKWD(totalKWD) : formatINR(totalINR)})
                    </p>
                  </div>
                </div>

              </div>


              {/* Checkout actions */}
              <div className="space-y-3">
                <Link
                  href="/checkout"
                  className="w-full py-4 bg-brand-brown hover:bg-brand-gold text-brand-cream border-[3px] border-brand-brown font-display tracking-widest text-sm uppercase rounded-none transition-all duration-200 active:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer shadow-[4px_4px_0_0_var(--brand-gold)] text-center"
                >
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={`https://wa.me/916300859856?text=${getWhatsAppCartText()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 bg-brand-green hover:bg-[#153017] text-brand-cream border-[3px] border-brand-brown font-display tracking-widest text-xs uppercase rounded-none transition-all duration-200 active:translate-y-0.5 flex items-center justify-center gap-1.5 cursor-pointer shadow-[4px_4px_0_0_var(--brand-brown)] text-center"
                >
                  <MessageSquare className="h-4.5 w-4.5" /> Express Order via WhatsApp
                </a>
              </div>

            </div>

          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
