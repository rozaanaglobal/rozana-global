"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useShop, Product, ProductVariant } from "@/context/ShopContext";
import QuickViewModal from "./QuickViewModal";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { currency, addToCart } = useShop();
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);

  const hasVariants = product.variants && product.variants.length > 0;
  const variants = (product.variants as ProductVariant[]) || [];
  
  // Sort ascending by weight or price, or keep as is. Let's just keep as is, or sort by price descending.
  // The original code sorted descending by price INR.
  const sortedVariants = hasVariants ? [...variants].sort((a, b) => b.priceINR - a.priceINR) : [];

  const currentPriceINR = hasVariants && sortedVariants[selectedVariantIndex] 
    ? sortedVariants[selectedVariantIndex].priceINR 
    : product.priceINR;
    
  const currentPriceKWD = hasVariants && sortedVariants[selectedVariantIndex] 
    ? sortedVariants[selectedVariantIndex].priceKWD 
    : product.priceKWD;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasVariants && sortedVariants[selectedVariantIndex]) {
      const v = sortedVariants[selectedVariantIndex];
      addToCart(product, 1, v.packWeight, v.weightUnit);
    } else {
      addToCart(product, 1);
    }
  };



  return (
    <div className="h-full flex flex-col">
      <div className="group bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full font-sans">
        
        {/* Image Section wrapped in Link */}
        <Link href={`/product/${product.id}`} className="relative aspect-square w-full bg-gray-50 overflow-hidden shrink-0 block cursor-pointer">
          <Image
            src={product.imageUrl || "https://images.unsplash.com/photo-1596708053429-c09cd86a80b4?auto=format&fit=crop&q=80&w=600"}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />

          {/* Promo banner badge */}
          {(product.promoBanner || product.isFeatured) && (
            <div className="absolute top-2 left-2 z-10">
              <span className="text-[11px] font-bold text-white px-2.5 py-1 rounded shadow-sm flex items-center gap-1" style={{ backgroundColor: '#F97316' }}>
                🔥 {product.promoBanner || "Top Selling"}
              </span>
            </div>
          )}
        </Link>

        {/* Content Section */}
        <div className="pt-4 px-4 pb-4 flex flex-col flex-grow text-center">
          

          {/* Title */}
          <Link href={`/product/${product.id}`} className="block mb-4 cursor-pointer min-h-[44px]">
            <h3 className="font-serif text-[15px] sm:text-[16px] font-bold text-gray-800 leading-snug line-clamp-2 hover:text-[#5c4326] transition-colors">
              {product.name}
            </h3>
          </Link>
          
          <div className="mt-auto w-full">
            {/* Variant Selector */}
            <div className="mb-3 w-full">
              {hasVariants ? (
                <div className="relative">
                  <select 
                    value={selectedVariantIndex}
                    onChange={(e) => setSelectedVariantIndex(Number(e.target.value))}
                    className="w-full appearance-none border border-gray-200 rounded text-sm px-3 py-2 bg-white focus:outline-none focus:border-[#5c4326] text-gray-700 cursor-pointer shadow-sm text-left font-medium"
                  >
                    {sortedVariants.map((v, i) => (
                      <option key={i} value={i}>{v.packWeight} {v.weightUnit}</option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
                </div>
              ) : (
                <div className="w-full border border-gray-100 rounded text-sm px-3 py-2 text-gray-600 bg-gray-50 text-left font-medium">
                  {product.packWeight} {product.weightUnit}
                </div>
              )}
            </div>

            {/* Price */}
            <div className="text-left font-bold text-gray-900 text-[15px] sm:text-[16px] mb-4">
              {currency === "INR" 
                ? `Rs. ${(currentPriceINR ?? 0).toLocaleString("en-IN")}.00`
                : `KD ${(currentPriceKWD ?? 0).toFixed(3)}`
              }
            </div>

            {/* Add to Cart Button */}
            <button 
              onClick={handleAddToCart}
              className="w-full text-center py-2.5 rounded text-white text-[13px] font-bold transition-colors hover:bg-[#5a141c] shadow-sm flex items-center justify-center gap-2"
              style={{ backgroundColor: '#7A1C26' }}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>

      {/* Quick View Modal */}
      {isQuickViewOpen && (
        <QuickViewModal product={product} onClose={() => setIsQuickViewOpen(false)} />
      )}
    </div>
  );
}
