"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, CreditCard, MessageSquare, Plus, Minus, ShieldCheck, Heart } from "lucide-react";
import { useShop, Product, ProductVariant } from "@/context/ShopContext";
import ProductCard from "./ProductCard";
import Navbar from "./Navbar";
import Footer from "./Footer";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

const getGalleryImages = (imageUrl: string | null | undefined): string[] => {
  const mainImg = imageUrl;
  if (!mainImg) return [];
  
  const galleryMap: Record<string, string[]> = {
    "anjeer": [
      "/images/products/Anjeer 1.png",
      "/images/products/Anjeer 2.png",
      "/images/products/Anjeer 3.png"
    ],
    "apricot": [
      "/images/products/Apricot 1.png",
      "/images/products/Apricot 2.png"
    ],
    "badam": [
      "/images/products/Badam 1.png",
      "/images/products/Badam 2.png"
    ],
    "kiwi": [
      "/images/products/Dry kiwi1.png",
      "/images/products/Dry kiwi 2.png"
    ],
    "elachi": [
      "/images/products/Elachi 1.png",
      "/images/products/Elachi 2.png"
    ],
    "honey": [
      "/images/products/Honey 1.png",
      "/images/products/Honey 2.png"
    ],
    "kaju": [
      "/images/products/Kaju 1.png",
      "/images/products/Kaju 2.png"
    ],
    "cashews.png": [
      "/images/products/Kaju 1.png",
      "/images/products/Kaju 2.png"
    ],
    "makhana": [
      "/images/products/makhana 1.png",
      "/images/products/Makhana2.png"
    ],
    "pista plain": [
      "/images/products/Pista plain 1-1 first.png",
      "/images/products/Pista plain 2.png"
    ],
    "pista salted": [
      "/images/products/Pista salted 1.png",
      "/images/products/Pista salted 1-1 image.png"
    ],
    "pista sp": [
      "/images/products/Pista salted 1.png",
      "/images/products/Pista salted 1-1 image.png"
    ],
    "pumpkin": [
      "/images/products/Pumpkin images.png"
    ],
    "sf seeds": [
      "/images/products/Sf seeds 1.png",
      "/images/products/Sf seeds 1-1.png",
      "/images/products/Sunflower with sheel1.png"
    ],
    "sunflower": [
      "/images/products/Sf seeds 1.png",
      "/images/products/Sf seeds 1-1.png",
      "/images/products/Sunflower with sheel1.png"
    ],
    "walnut": [
      "/images/products/Walnut Image 1.png",
      "/images/products/Walnut image 2.png",
      "/images/products/Walnut image 3.png"
    ],
    "mabroom": [
      "/images/products/mabroom1.png"
    ],
    "leaves": [
      "/images/products/B leaves 1.png"
    ]
  };

  const lowercaseImg = mainImg.toLowerCase();
  
  for (const key in galleryMap) {
    if (lowercaseImg.includes(key)) {
      return galleryMap[key];
    }
  }
  
  return [mainImg];
};

export default function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  // Always use DB images array. Fall back to imageUrl only (never hardcoded local paths).
  const galleryImages =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
      ? [product.imageUrl]
      : [];
  const { currency, addToCart } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(galleryImages[0] || product.imageUrl);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants && product.variants.length > 0 ? (product.variants[0] as ProductVariant) : null
  );
  const router = useRouter();

  const handleIncrement = () => setQuantity((prev) => prev + 1);
  const handleDecrement = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  const handleAddToCart = () => {
    addToCart(
      product,
      quantity,
      selectedVariant ? selectedVariant.packWeight : product.packWeight,
      selectedVariant ? selectedVariant.weightUnit : product.weightUnit
    );
  };

  const handleBuyNow = () => {
    addToCart(
      product,
      quantity,
      selectedVariant ? selectedVariant.packWeight : product.packWeight,
      selectedVariant ? selectedVariant.weightUnit : product.weightUnit
    );
    router.push("/cart");
  };

  const handleOrderOnWhatsapp = () => {
    addToCart(
      product,
      quantity,
      selectedVariant ? selectedVariant.packWeight : product.packWeight,
      selectedVariant ? selectedVariant.weightUnit : product.weightUnit
    );
    router.push("/checkout");
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-brown font-sans relative">
      <div className="grain absolute inset-0 pointer-events-none"></div>
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 md:pt-32">
        {/* Breadcrumb navigation */}
        <div className="text-[10px] font-bold text-brand-brown/65 mb-8 tracking-widest font-display flex items-center gap-2 flex-wrap">
          <Link href="/" className="hover:text-brand-gold transition-colors">
            HOME
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-brand-gold transition-colors">
            SHOP
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${product.category?.slug}`}
            className="hover:text-brand-gold transition-colors uppercase"
          >
            {product.category?.name || "Premium Selection"}
          </Link>
          <span>/</span>
          <span className="text-brand-gold uppercase">{product.name}</span>
        </div>

        {/* Product Info Block */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 mb-20">
          
          {/* Gallery side */}
          <div className="space-y-6">
            <div className="relative aspect-square w-full bg-brand-cream border border-brand-brown/10 rounded-2xl overflow-hidden shadow-md">
              <Image
                src={activeImage || "https://images.unsplash.com/photo-1596708053429-c09cd86a80b4?auto=format&fit=crop&q=80&w=600"}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            </div>
            
            {/* Thumbnails */}
            {galleryImages.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`relative aspect-square rounded-xl border cursor-pointer transition-all overflow-hidden ${
                      activeImage === img ? "border-brand-brown shadow-sm scale-105" : "border-brand-brown/20 hover:border-brand-brown"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} gallery ${idx + 1}`}
                      fill
                      sizes="100px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info side */}
          <div className="flex flex-col justify-between">
            <div className="space-y-6">
              {/* Category */}
              <div>
                <span className="inline-block px-3 py-1 bg-brand-beige border border-brand-brown/10 font-display text-xs font-bold tracking-widest uppercase rounded-full">
                  {product.category?.name || "Premium Selection"}
                </span>
              </div>

              {/* Name */}
              <h1 className="font-heading text-4xl sm:text-5xl font-black uppercase tracking-tight leading-none text-brand-brown">
                {product.name}
              </h1>

              {/* Telugu Name */}
              {product.teluguName && product.teluguName !== product.name && (
                <p className="text-xl font-sans text-brand-brown/70 font-semibold italic">
                  {product.teluguName}
                </p>
              )}

              {/* Price Row */}
              <div className="p-5 bg-brand-beige border border-brand-brown/10 rounded-2xl flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-[10px] font-bold text-brand-brown/55 uppercase tracking-widest">Price</p>
                  {currency === "INR" ? (
                    <div className="flex flex-col mt-1">
                      <span className="text-3xl font-bold font-heading text-brand-brown">
                        ₹{(selectedVariant ? selectedVariant.priceINR : product.priceINR).toLocaleString("en-IN")}
                      </span>
                      <span className="text-[10px] font-bold text-brand-brown/50 tracking-wider mt-0.5">
                        APPROX. KD {(selectedVariant ? selectedVariant.priceKWD : product.priceKWD).toFixed(3)}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col mt-1">
                      <span className="text-3xl font-bold font-heading text-brand-brown">
                        KD {(selectedVariant ? selectedVariant.priceKWD : product.priceKWD).toFixed(3)}
                      </span>
                      <span className="text-[10px] font-bold text-brand-brown/50 tracking-wider mt-0.5">
                        APPROX. ₹{(selectedVariant ? selectedVariant.priceINR : product.priceINR).toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-brand-brown/55 uppercase tracking-widest">Weight</p>
                  <p className="text-xl font-black font-heading mt-1 text-brand-brown uppercase">
                    {selectedVariant ? selectedVariant.packWeight : product.packWeight} {selectedVariant ? selectedVariant.weightUnit : product.weightUnit}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2 border-t border-brand-brown/10 pt-6">
                <h4 className="font-heading text-lg font-black uppercase tracking-wider text-brand-brown">Overview</h4>
                <p className="text-sm text-brand-brown/85 leading-relaxed">
                  {product.description || "Carefully handpicked and packaged to preserve the natural taste, texture, and aroma. Sourced from organic growers and authenticated for top-tier imports. Perfect for family tables, festivals, and gifting."}
                </p>
              </div>

              {/* Product Variants (Pack Sizes) Selector */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-3 border-t border-brand-brown/10 pt-6">
                  <h4 className="font-heading text-xs font-black uppercase tracking-wider text-brand-brown/65">
                    Pack Sizes
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {(product.variants as ProductVariant[]).map((v, idx) => {
                      const isSelected = selectedVariant?.packWeight === v.packWeight && selectedVariant?.weightUnit === v.weightUnit;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedVariant(v)}
                          className={`p-3.5 border rounded-xl flex flex-col items-start gap-1 transition-all text-left cursor-pointer ${
                            isSelected
                              ? "border-brand-brown bg-brand-beige/50 shadow-md ring-2 ring-brand-brown/15"
                              : "border-brand-brown/10 bg-[#FAF8F5]/30 hover:border-brand-gold/45 hover:shadow-sm"
                          }`}
                        >
                          <span className="text-xs font-black uppercase tracking-wider text-brand-brown">
                            {v.packWeight} {v.weightUnit}
                          </span>
                          <span className="text-xs font-bold text-brand-gold mt-0.5">
                            {currency === "INR" ? `₹${v.priceINR}` : `KD ${v.priceKWD.toFixed(3)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity Selector */}
              <div className="flex items-center gap-4 pt-2">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-brown/65">Quantity:</span>
                <div className="flex items-center border border-brand-brown/10 rounded-full overflow-hidden bg-brand-cream shadow-sm p-0.5">
                  <button
                    onClick={handleDecrement}
                    className="p-2 hover:bg-brand-gold/10 text-brand-brown transition-colors cursor-pointer rounded-full"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center font-bold text-base">{quantity}</span>
                  <button
                    onClick={handleIncrement}
                    className="p-2 hover:bg-brand-gold/10 text-brand-brown transition-colors cursor-pointer rounded-full"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* CTA Actions */}
            <div className="space-y-4 pt-8 border-t border-brand-gold/10 mt-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={handleAddToCart}
                  className="w-full py-3.5 border border-brand-brown bg-brand-brown hover:bg-brand-gold hover:border-brand-gold text-brand-cream font-display tracking-widest text-xs uppercase rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <ShoppingBag className="h-4.5 w-4.5" /> Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  className="w-full py-3.5 border border-brand-gold/10 bg-brand-cream hover:bg-brand-gold hover:text-brand-cream hover:border-brand-gold text-brand-gold font-display tracking-widest text-xs uppercase rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <CreditCard className="h-4.5 w-4.5" /> Buy Now
                </button>
              </div>

              <button
                onClick={handleOrderOnWhatsapp}
                className="w-full py-3.5 bg-brand-green hover:bg-emerald-700 text-brand-cream font-display tracking-widest text-xs uppercase rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <MessageSquare className="h-4.5 w-4.5" /> Order on WhatsApp
              </button>

              {/* Guarantees */}
              <div className="pt-4 flex items-center gap-6 text-xs text-brand-brown/65">
                <div className="flex items-center gap-1.5 font-semibold">
                  <ShieldCheck className="h-4.5 w-4.5 text-brand-gold shrink-0" />
                  <span>100% Quality Checked</span>
                </div>
                <div className="flex items-center gap-1.5 font-semibold">
                  <ShieldCheck className="h-4.5 w-4.5 text-brand-gold shrink-0" />
                  <span>Secure Direct Import</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="pt-16 border-t border-brand-brown/10">
            <h3 className="font-heading text-3xl font-black uppercase tracking-wider mb-8">Related Delicacies</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
