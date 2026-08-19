"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";

export interface ProductVariant {
  packWeight: number;
  weightUnit: string;
  priceINR: number;
  priceKWD: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  teluguName?: string | null;
  description?: string | null;
  imageUrl: string;
  images?: string[];
  sortOrder?: number;
  packWeight: number;
  weightUnit: string;
  priceINR: number;
  priceKWD: number;
  slashPriceINR?: number | null;
  promoBanner?: string | null;
  stock: number;
  isFeatured: boolean;
  isActive: boolean;
  categoryId: string;
  category?: {
    name: string;
    slug: string;
  } | null;
  variants?: ProductVariant[] | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedWeight?: number;
  selectedUnit?: string;
}

// Helper to resolve the correct price for a cart item
export function getCartItemPrice(item: CartItem) {
  if (item.selectedWeight !== undefined && item.selectedUnit && item.product.variants) {
    const variant = item.product.variants.find(
      (v) => v.packWeight === item.selectedWeight && v.weightUnit === item.selectedUnit
    );
    if (variant) {
      return { priceINR: variant.priceINR, priceKWD: variant.priceKWD };
    }
  }
  return { priceINR: item.product.priceINR, priceKWD: item.product.priceKWD };
}

export type Currency = "INR" | "KWD";

export interface AppliedPromo {
  id: string;
  code: string;
  discountAmountINR: number;
  discountAmountKWD: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface ShopContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  exchangeRate: number;
  setExchangeRate: (r: number) => void;
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedWeight?: number, selectedUnit?: string) => void;
  removeFromCart: (productId: string, selectedWeight?: number, selectedUnit?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedWeight?: number, selectedUnit?: string) => void;
  clearCart: () => void;
  getCartSubtotal: () => { inr: number; kwd: number };
  getCartCount: () => number;
  toasts: ToastMessage[];
  addToast: (message: string, type?: "success" | "error" | "info") => void;
  removeToast: (id: string) => void;
  appliedPromo: AppliedPromo | null;
  setAppliedPromo: (promo: AppliedPromo | null) => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("INR");
  const [exchangeRate, setExchangeRate] = useState<number>(275.5);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [appliedPromo, setAppliedPromoState] = useState<AppliedPromo | null>(null);

  // Load cart and currency from localStorage
  useEffect(() => {
    queueMicrotask(() => {
      const savedCart = localStorage.getItem("rozana_cart");
      if (savedCart) {
        try {
          setCart(JSON.parse(savedCart));
        } catch {
          console.error("Failed to parse cart");
        }
      }

      const savedCurrency = localStorage.getItem("rozana_currency");
      if (savedCurrency === "INR" || savedCurrency === "KWD") {
        setCurrencyState(savedCurrency);
      }

      const savedPromo = localStorage.getItem("rozana_promo");
      if (savedPromo) {
        try {
          setAppliedPromoState(JSON.parse(savedPromo));
        } catch {
          console.error("Failed to parse promo");
        }
      }
    });

    // Fetch live currency rate from DB
    fetch("/api/currency")
      .then((res) => res.json())
      .then((data) => {
        if (data.rate) {
          setExchangeRate(data.rate);
        }
      })
      .catch((err) => console.error("Error fetching rate", err));
  }, []);

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem("rozana_currency", c);
  };

  const setAppliedPromo = (promo: AppliedPromo | null) => {
    setAppliedPromoState(promo);
    if (promo) {
      localStorage.setItem("rozana_promo", JSON.stringify(promo));
    } else {
      localStorage.removeItem("rozana_promo");
    }
  };

  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem("rozana_cart", JSON.stringify(newCart));
  };

  const toastIdRef = useRef(0);
  const addToast = (message: string, type: "success" | "error" | "info" = "success") => {
    toastIdRef.current += 1;
    const id = `toast-${toastIdRef.current}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 3000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addToCart = (product: Product, quantity = 1, selectedWeight?: number, selectedUnit?: string) => {
    const w = selectedWeight !== undefined ? selectedWeight : product.packWeight;
    const u = selectedUnit || product.weightUnit;

    const existingIndex = cart.findIndex(
      (item) => item.product.id === product.id && item.selectedWeight === w && item.selectedUnit === u
    );
    const newCart = [...cart];

    if (existingIndex > -1) {
      newCart[existingIndex].quantity += quantity;
    } else {
      newCart.push({ product, quantity, selectedWeight: w, selectedUnit: u });
    }

    saveCart(newCart);
    addToast(`Added ${product.name} (${w} ${u}) to cart!`, "success");
  };

  const removeFromCart = (productId: string, selectedWeight?: number, selectedUnit?: string) => {
    const w = selectedWeight;
    const u = selectedUnit;
    
    const item = cart.find(
      (item) => item.product.id === productId && item.selectedWeight === w && item.selectedUnit === u
    );
    const newCart = cart.filter(
      (item) => !(item.product.id === productId && item.selectedWeight === w && item.selectedUnit === u)
    );
    saveCart(newCart);
    if (item) {
      addToast(`Removed ${item.product.name} (${item.selectedWeight} ${item.selectedUnit}) from cart.`, "info");
    }
  };

  const updateQuantity = (productId: string, quantity: number, selectedWeight?: number, selectedUnit?: string) => {
    const w = selectedWeight;
    const u = selectedUnit;

    if (quantity <= 0) {
      removeFromCart(productId, w, u);
      return;
    }
    const newCart = cart.map((item) => {
      if (item.product.id === productId && item.selectedWeight === w && item.selectedUnit === u) {
        return { ...item, quantity };
      }
      return item;
    });
    saveCart(newCart);
  };

  const clearCart = () => {
    saveCart([]);
    setAppliedPromo(null);
  };

  const getCartSubtotal = () => {
    let inr = 0;
    let kwd = 0;
    cart.forEach((item) => {
      const prices = getCartItemPrice(item);
      inr += prices.priceINR * item.quantity;
      kwd += prices.priceKWD * item.quantity;
    });
    return { inr, kwd };
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <ShopContext.Provider
      value={{
        currency,
        setCurrency,
        exchangeRate,
        setExchangeRate,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartSubtotal,
        getCartCount,
        toasts,
        addToast,
        removeToast,
        appliedPromo,
        setAppliedPromo,
      }}
    >
      {children}

      {/* Elegant Custom Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-none border-[3px] border-brand-brown flex items-center justify-between gap-3 text-xs uppercase tracking-wider font-display font-black shadow-[4px_4px_0_0_var(--brand-gold)] transition-all duration-300 transform translate-y-0 ${
              toast.type === "success"
                ? "bg-brand-green text-brand-cream"
                : toast.type === "error"
                ? "bg-red-800 text-brand-cream"
                : "bg-brand-gold text-brand-cream"
            }`}
          >
            <span>{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-brand-cream/80 hover:text-brand-cream font-black text-sm ml-3 cursor-pointer"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (context === undefined) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return context;
}
