"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ShoppingBag, Plus, Minus, ArrowRight } from "lucide-react";
import { useShop, Product, ProductVariant } from "@/context/ShopContext";

interface QuickViewModalProps {
  product: Product;
  onClose: () => void;
}

export default function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { currency, addToCart } = useShop();
  const [quantity, setQuantity] = useState(1);

  const handleIncrement = () => setQuantity((prev) => prev + 1);
  const handleDecrement = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  const hasVariants = product.variants && product.variants.length > 0;
  const firstVariant = hasVariants && product.variants ? product.variants[0] : null;
  const displayINR = firstVariant ? firstVariant.priceINR : product.priceINR;
  const displayKWD = firstVariant ? firstVariant.priceKWD : product.priceKWD;
  const displayWeight = firstVariant ? `${firstVariant.packWeight} ${firstVariant.weightUnit}` : `${product.packWeight} ${product.weightUnit}`;

  const handleAddToCart = () => {
    addToCart(
      product,
      quantity,
      firstVariant ? firstVariant.packWeight : product.packWeight,
      firstVariant ? firstVariant.weightUnit : product.weightUnit
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-brown/40 backdrop-blur-sm relative">
      <div className="grain absolute inset-0 pointer-events-none"></div>
      {/* Overlay click to close */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* Modal Box */}
      <div className="relative bg-brand-cream border border-brand-brown/10 rounded-3xl overflow-hidden shadow-2xl max-w-3xl w-full flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-brand-cream hover:bg-brand-beige border border-brand-brown/10 rounded-full text-brand-brown transition-colors shadow-sm cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Image side */}
        <div className="relative w-full md:w-1/2 aspect-square md:aspect-auto md:h-96 bg-brand-cream border-b md:border-b-0 md:border-r border-brand-brown/10">
          <Image
            src={product.imageUrl || "https://images.unsplash.com/photo-1596708053429-c09cd86a80b4?auto=format&fit=crop&q=80&w=600"}
            alt={product.name}
            fill
            className="object-cover"
          />
        </div>

        {/* Content side */}
        <div className="p-6 md:p-8 flex flex-col justify-between w-full md:w-1/2 font-sans text-brand-brown">
          <div>
            {/* Category */}
            <div>
              <span className="text-[9px] font-bold text-brand-gold uppercase tracking-widest mb-1.5 px-3 py-1 bg-brand-beige border border-brand-brown/10 inline-block font-display rounded-full">
                {product.category?.name || "Premium Selection"}
              </span>
            </div>

            {/* Name */}
            <h2 className="font-heading text-2xl md:text-3xl font-black uppercase mb-1 leading-none text-brand-brown">
              {product.name}
            </h2>

            {/* Telugu Name */}
            {product.teluguName && product.teluguName !== product.name && (
              <p className="text-sm font-sans text-brand-brown/70 italic font-semibold mb-3">
                {product.teluguName}
              </p>
            )}

            {/* Price */}
            <div className="mb-4">
              {currency === "INR" ? (
                <div className="flex flex-col">
                  <span className="text-2xl font-bold font-heading text-brand-brown">
                    {hasVariants ? "From " : ""}₹{displayINR.toLocaleString("en-IN")}
                  </span>
                  <span className="text-[9px] font-bold text-brand-brown/55 tracking-wider">
                    {hasVariants ? "From " : ""}KD {displayKWD.toFixed(3)}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col">
                  <span className="text-2xl font-bold font-heading text-brand-brown">
                    {hasVariants ? "From " : ""}KD {displayKWD.toFixed(3)}
                  </span>
                  <span className="text-[9px] font-bold text-brand-brown/50 tracking-wider">
                    {hasVariants ? "From " : ""}APPROX. ₹{displayINR.toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>

            {/* Description */}
            <p className="text-xs text-brand-brown/85 mb-4 leading-relaxed line-clamp-3">
              {product.description || "Indulge in the handpicked, high-quality gourmet essentials selected for their premium taste and health benefits."}
            </p>

            {/* Pack Weight */}
            <div className="text-xs font-bold uppercase tracking-wider text-brand-brown/70 mb-6 flex gap-2">
              <span>Weight:</span>
              <span className="text-brand-brown font-black">
                {displayWeight}
              </span>
            </div>
          </div>

          {/* Action Row */}
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-brown/60">Quantity:</span>
              <div className="flex items-center border border-brand-brown/10 rounded-full overflow-hidden bg-brand-cream shadow-sm p-0.5">
                <button
                  onClick={handleDecrement}
                  className="p-1.5 hover:bg-brand-gold/10 text-brand-brown transition-colors cursor-pointer rounded-full"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="w-10 text-center font-bold text-sm">{quantity}</span>
                <button
                  onClick={handleIncrement}
                  className="p-1.5 hover:bg-brand-gold/10 text-brand-brown transition-colors cursor-pointer rounded-full"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={handleAddToCart}
                className="w-full py-3.5 bg-brand-brown hover:bg-brand-gold hover:border-brand-gold text-brand-cream border border-brand-brown/10 rounded-full text-xs font-display tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
              >
                <ShoppingBag className="h-4 w-4" /> Add to Cart
              </button>
              
              <Link
                href={`/product/${product.id}`}
                onClick={onClose}
                className="w-full py-2 text-center text-[10px] font-bold text-brand-brown/70 hover:text-brand-gold hover:underline transition-colors flex items-center justify-center gap-1.5 uppercase font-display tracking-wider"
              >
                View Full Details <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
