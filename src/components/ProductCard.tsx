"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useShop, Product, ProductVariant } from "@/context/ShopContext";
import QuickViewModal from "./QuickViewModal";

const getOriginBadge = (slug?: string) => {
  if (!slug) return { flag: "🌐", text: "Premium" };
  const s = slug.toLowerCase();
  if (s.includes("dates")) return { flag: "🇸🇦", text: "Saudi Import" };
  if (s.includes("chocolates") || s.includes("imported")) return { flag: "🇰🇼", text: "Kuwait Direct" };
  if (s.includes("spices") || s.includes("dry-fruits") || s.includes("honey")) return { flag: "🇮🇳", text: "Guntur Desk" };
  return { flag: "✨", text: "Select Quality" };
};

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { currency, addToCart } = useShop();
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  // Format currency displays
  const origin = getOriginBadge(product.category?.slug || product.categoryId);

  const hasVariants = product.variants && product.variants.length > 0;
  const variants = (product.variants as ProductVariant[]) || [];
  const sortedVariants = hasVariants ? [...variants].sort((a, b) => a.priceINR - b.priceINR) : [];
  const displayWeight = hasVariants && sortedVariants[0] ? `${sortedVariants[0].packWeight} ${sortedVariants[0].weightUnit}` : `${product.packWeight} ${product.weightUnit}`;

  const displayPrice = () => {
    const baseINR = hasVariants && sortedVariants[0] ? sortedVariants[0].priceINR : product.priceINR;
    const baseKWD = hasVariants && sortedVariants[0] ? sortedVariants[0].priceKWD : product.priceKWD;
    const slash = product.slashPriceINR;
    const discountPct = slash && slash > baseINR ? Math.round((1 - baseINR / slash) * 100) : null;

    if (currency === "INR") {
      return (
        <div className="flex flex-col items-center">
          <div className="flex items-baseline gap-1.5 justify-center flex-wrap">
            {slash && slash > baseINR && (
              <span className="text-xs text-gray-400 line-through font-mono">
                ₹{slash.toLocaleString("en-IN")}
              </span>
            )}
            <span className="text-sm sm:text-base font-bold text-brand-brown font-mono">
              {hasVariants ? "From " : ""}₹{baseINR.toLocaleString("en-IN")}
            </span>
            {discountPct && (
              <span className="text-[9px] font-black text-white bg-[#D62F3A] px-1.5 py-0.5 rounded">
                -{discountPct}%
              </span>
            )}
          </div>
          <span className="text-[9px] text-brand-brown/60 uppercase tracking-wider font-semibold font-mono">
            {hasVariants ? "From " : ""}KD {baseKWD.toFixed(3)}
          </span>
        </div>
      );
    } else {
      return (
        <div className="flex flex-col items-center">
          <span className="text-sm sm:text-base font-bold text-brand-brown font-mono">
            {hasVariants ? "From " : ""}KD {baseKWD.toFixed(3)}
          </span>
          <div className="flex items-center gap-1 justify-center">
            {slash && slash > product.priceINR && (
              <span className="text-[9px] text-gray-400 line-through font-mono">
                ₹{slash.toLocaleString("en-IN")}
              </span>
            )}
            <span className="text-[9px] text-brand-brown/60 uppercase tracking-wider font-semibold font-mono">
              {hasVariants ? "From " : ""}₹{baseINR.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col h-full font-sans">
        
        {/* Clickable Card Body */}
        <Link href={`/product/${product.id}`} className="flex flex-col flex-grow cursor-pointer">
          {/* Image Section */}
          <div className="relative aspect-square w-full bg-gray-50 overflow-hidden shrink-0">
            <Image
              src={product.imageUrl || "https://images.unsplash.com/photo-1596708053429-c09cd86a80b4?auto=format&fit=crop&q=80&w=600"}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />

            {/* Promo banner badge — custom text takes priority, then isFeatured = BESTSELLER */}
            {(product.promoBanner || product.isFeatured) && (
              <div className="absolute top-0 right-0">
                <span className="text-[10px] font-bold tracking-widest uppercase text-white px-3 py-1.5" style={{ backgroundColor: '#D62F3A' }}>
                  {product.promoBanner || "BESTSELLER"}
                </span>
              </div>
            )}
            
            {/* Origin flag for products without any banner */}
            {!product.promoBanner && !product.isFeatured && (
              <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm border border-gray-100 rounded-full px-2 py-0.5 flex items-center gap-1 shadow-sm">
                <span className="text-xs">{origin.flag}</span>
                <span className="text-[8px] font-black tracking-widest text-brand-brown uppercase">{origin.text}</span>
              </div>
            )}
          </div>

          {/* Content Section */}
          <div className="pt-3 sm:pt-5 px-2 sm:px-4 pb-3 sm:pb-4 flex flex-col flex-grow text-center">
            {/* Name */}
            <h3 className="font-serif text-[14px] sm:text-[17px] leading-snug mb-1 sm:mb-2 line-clamp-2" style={{ color: '#D62F3A' }}>
              {product.name}
            </h3>
            
            {/* Pack Weight & Telugu Name */}
            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-2">
              {displayWeight} 
              {product.teluguName && product.teluguName !== product.name && ` • ${product.teluguName}`}
            </div>

            {/* Price */}
            <div className="mt-auto pt-2 flex items-center justify-center">
              {displayPrice()}
            </div>
          </div>
          {/* Action Button */}
          <div
            className="w-full text-center py-2 sm:py-3 text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-widest transition-colors hover:bg-[#2d1b18] mt-auto"
            style={{ backgroundColor: '#3e2723' }}
          >
            SHOP NOW
          </div>
        </Link>
      </div>

      {/* Quick View Modal */}
      {isQuickViewOpen && (
        <QuickViewModal product={product} onClose={() => setIsQuickViewOpen(false)} />
      )}
    </div>
  );
}
