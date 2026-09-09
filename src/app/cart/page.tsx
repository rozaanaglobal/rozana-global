"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  MessageSquare,
  ShieldCheck,
  Truck,
  Sparkles,
  Tag,
  CheckCircle2,
} from "lucide-react";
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
    let text = "Hi Rozana Global! I want to order:\n\n";
    cart.forEach((item) => {
      const prices = getCartItemPrice(item);
      const w = item.selectedWeight !== undefined ? item.selectedWeight : item.product.packWeight;
      const u = item.selectedUnit || item.product.weightUnit;
      text += `• ${item.quantity} x ${item.product.name} (${w} ${u}) - ${formatINR(prices.priceINR * item.quantity)}\n`;
    });
    text += `\nSubtotal: ${formatINR(subtotalINR)}`;
    text += `\nDelivery & Packing: ${formatINR(deliveryChargeINR)}`;
    if (appliedPromo) {
      text += `\nPromo (${appliedPromo.code}): -${formatINR(appliedPromo.discountAmountINR)}`;
    }
    text += `\n*Total Due: ${formatINR(totalINR)}*`;
    return encodeURIComponent(text);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-800 font-sans relative selection:bg-[#7A1C26]/15">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-20 md:pt-28 pb-20">
        {/* Top Breadcrumbs & Back */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500 hover:text-[#7A1C26] transition-colors py-1.5 px-3 rounded-full hover:bg-stone-100/80"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continue Shopping
          </Link>

          {cartCount > 0 && (
            <span className="text-xs font-semibold text-stone-500 bg-stone-100 px-3 py-1 rounded-full">
              {cartCount} {cartCount === 1 ? "Item" : "Items"} in Cart
            </span>
          )}
        </div>

        {/* Page Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="h-2 w-2 rounded-full bg-[#7A1C26]"></span>
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#7A1C26]">Your Bag</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">Shopping Cart</h1>
          <p className="text-sm text-stone-500 mt-1">Review your premium dates, nuts, and dry fruit selections</p>
        </div>

        {cartCount === 0 ? (
          /* Empty Cart State */
          <div className="bg-white rounded-3xl border border-stone-200/80 p-12 sm:p-16 text-center shadow-sm max-w-xl mx-auto my-8">
            <div className="w-20 h-20 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 flex items-center justify-center mx-auto mb-6 text-[#7A1C26] shadow-inner">
              <ShoppingBag className="h-9 w-9 stroke-[1.5]" />
            </div>
            <h2 className="text-2xl font-bold text-stone-900 mb-2">Your Cart is Currently Empty</h2>
            <p className="text-sm text-stone-500 mb-8 max-w-sm mx-auto leading-relaxed">
              Explore our handpicked collection of royal dates, gourmet dry fruits, and luxury imported essentials.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#7A1C26] hover:bg-[#5A0E16] text-white font-semibold text-sm rounded-full transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer"
            >
              Start Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => {
                const prices = getCartItemPrice(item);
                const w = item.selectedWeight !== undefined ? item.selectedWeight : item.product.packWeight;
                const u = item.selectedUnit || item.product.weightUnit;

                return (
                  <div
                    key={`${item.product.id}-${w}-${u}`}
                    className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 relative group"
                  >
                    {/* Thumbnail */}
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 bg-stone-50 border border-stone-100 rounded-xl overflow-hidden shrink-0">
                      <Image
                        src={item.product.imageUrl || "https://images.unsplash.com/photo-1596708053429-c09cd86a80b4?auto=format&fit=crop&q=80&w=300"}
                        alt={item.product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-grow min-w-0 pr-8 sm:pr-0">
                      <Link
                        href={`/product/${item.product.id}`}
                        className="font-bold text-base sm:text-lg text-stone-900 hover:text-[#7A1C26] transition-colors line-clamp-1 block"
                      >
                        {item.product.name}
                      </Link>
                      {item.product.teluguName && item.product.teluguName !== item.product.name && (
                        <p className="text-xs text-stone-500 font-medium italic mt-0.5">
                          {item.product.teluguName}
                        </p>
                      )}

                      <div className="flex items-center gap-2 mt-2">
                        <span className="inline-flex items-center text-[11px] font-semibold bg-[#E6EDE5]/80 text-[#1B3B22] px-2.5 py-0.5 rounded-full">
                          Pack Weight: {w} {u}
                        </span>
                        <span className="text-[11px] text-stone-400 font-medium">
                          {currency === "INR"
                            ? `${formatINR(prices.priceINR)} / unit`
                            : `${formatKWD(prices.priceKWD)} / unit`}
                        </span>
                      </div>
                    </div>

                    {/* Quantity Selector & Price Area */}
                    <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                      {/* Quantity Selector */}
                      <div className="inline-flex items-center bg-stone-50 border border-stone-200/90 rounded-full p-1 shadow-xs">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedWeight, item.selectedUnit)}
                          className="size-7 rounded-full bg-white shadow-xs border border-stone-200/60 flex items-center justify-center text-stone-700 hover:bg-[#7A1C26] hover:text-white hover:border-[#7A1C26] transition-all cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center font-bold text-sm text-stone-800">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedWeight, item.selectedUnit)}
                          className="size-7 rounded-full bg-white shadow-xs border border-stone-200/60 flex items-center justify-center text-stone-700 hover:bg-[#7A1C26] hover:text-white hover:border-[#7A1C26] transition-all cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Price Display */}
                      <div className="text-right shrink-0">
                        <p className="font-bold text-base sm:text-lg text-stone-900">
                          {currency === "INR"
                            ? formatINR(prices.priceINR * item.quantity)
                            : formatKWD(prices.priceKWD * item.quantity)}
                        </p>
                        <p className="text-[11px] text-stone-400 font-medium mt-0.5">
                          {currency === "INR"
                            ? `approx. ${formatKWD(prices.priceKWD * item.quantity)}`
                            : `approx. ${formatINR(prices.priceINR * item.quantity)}`}
                        </p>
                      </div>

                      {/* Delete Button */}
                      <button
                        onClick={() => removeFromCart(item.product.id, item.selectedWeight, item.selectedUnit)}
                        className="size-8 rounded-xl flex items-center justify-center text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Delivery notice banner */}
              <div className="bg-[#E6EDE5]/50 border border-[#1B3B22]/15 rounded-2xl p-4 flex items-center gap-3.5 text-xs text-[#1B3B22]">
                <div className="size-8 rounded-full bg-white border border-[#1B3B22]/20 flex items-center justify-center shrink-0 text-[#1B3B22]">
                  <Truck className="h-4 w-4" />
                </div>
                <div>
                  <span className="font-bold">Fast & Safe Logistics:</span> Orders are securely vacuum-packed to preserve freshness and shipped across India & Kuwait.
                </div>
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-4 bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-7 shadow-sm space-y-6 lg:sticky lg:top-28">
              <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                <h3 className="text-lg font-bold text-stone-900">Order Summary</h3>
                <span className="text-xs font-semibold text-stone-500 bg-stone-100 px-2.5 py-0.5 rounded-full">
                  {cartCount} Items
                </span>
              </div>

              <div className="space-y-3.5 text-sm">
                {/* Subtotal */}
                <div className="flex justify-between items-center text-stone-600">
                  <span className="font-medium">Subtotal</span>
                  <div className="text-right">
                    <span className="font-bold text-stone-900">
                      {currency === "INR" ? formatINR(subtotalINR) : formatKWD(subtotalKWD)}
                    </span>
                    <span className="text-[11px] text-stone-400 block font-normal">
                      ({currency === "INR" ? formatKWD(subtotalKWD) : formatINR(subtotalINR)})
                    </span>
                  </div>
                </div>

                {/* Delivery & Packing */}
                <div className="flex justify-between items-center text-stone-600">
                  <div className="flex flex-col">
                    <span className="font-medium">Delivery & Packing</span>
                    <span className="text-[10px] text-stone-400">Tiered logistics rate</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-stone-900">
                      {currency === "INR" ? formatINR(deliveryChargeINR) : formatKWD(deliveryChargeKWD)}
                    </span>
                    <span className="text-[11px] text-stone-400 block font-normal">
                      ({currency === "INR" ? formatKWD(deliveryChargeKWD) : formatINR(deliveryChargeINR)})
                    </span>
                  </div>
                </div>

                {/* Promo Code Discount (if applied) */}
                {appliedPromo && (
                  <div className="flex justify-between items-center pt-2 text-[#267A35] border-t border-stone-100">
                    <div className="flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5" />
                      <span className="font-semibold text-xs uppercase">{appliedPromo.code}</span>
                      <button
                        onClick={() => setAppliedPromo(null)}
                        className="text-[11px] text-red-500 hover:underline ml-1 font-medium cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <span className="font-bold">
                      -{currency === "INR" ? formatINR(appliedPromo.discountAmountINR) : formatKWD(appliedPromo.discountAmountKWD)}
                    </span>
                  </div>
                )}

                {/* Promo Code Input Form */}
                {!appliedPromo && (
                  <form onSubmit={handleApplyPromo} className="pt-2 border-t border-stone-100">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          placeholder="Promo code"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                          className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold uppercase text-stone-900 placeholder:normal-case placeholder:font-normal placeholder:text-stone-400 focus:bg-white focus:border-[#7A1C26] focus:ring-2 focus:ring-[#7A1C26]/10 outline-none transition-all"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isApplyingPromo || !promoInput.trim()}
                        className="px-4 py-2.5 bg-stone-900 hover:bg-[#7A1C26] text-white text-xs font-semibold rounded-xl transition-colors disabled:opacity-40 cursor-pointer shrink-0"
                      >
                        {isApplyingPromo ? "..." : "Apply"}
                      </button>
                    </div>
                  </form>
                )}

                {/* Estimated Total */}
                <div className="pt-4 border-t border-stone-200/90 flex justify-between items-baseline">
                  <div>
                    <span className="text-base font-bold text-stone-900 block">Total Amount</span>
                    <span className="text-[11px] text-stone-400">Includes all taxes & delivery</span>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#7A1C26]">
                      {currency === "INR" ? formatINR(totalINR) : formatKWD(totalKWD)}
                    </p>
                    <p className="text-xs font-medium text-stone-500 mt-0.5">
                      {currency === "INR" ? `approx. ${formatKWD(totalKWD)}` : `approx. ${formatINR(totalINR)}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Checkout Action Buttons */}
              <div className="space-y-3 pt-2">
                <Link
                  href="/checkout"
                  className="w-full py-3.5 px-6 bg-[#7A1C26] hover:bg-[#5A0E16] text-white font-semibold text-sm rounded-xl transition-all duration-300 shadow-sm hover:shadow-md flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={`https://wa.me/916300859856?text=${getWhatsAppCartText()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-6 bg-[#267A35] hover:bg-[#1e612a] text-white font-semibold text-xs rounded-xl transition-all duration-300 shadow-sm hover:shadow-md flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  <MessageSquare className="h-4 w-4" /> Express Order via WhatsApp
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-4 border-t border-stone-100 flex items-center justify-center gap-6 text-[11px] text-stone-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#267A35]" /> 100% Authentic
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#7A1C26]" /> Quality Assured
                </span>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
