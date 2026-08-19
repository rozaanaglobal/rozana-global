"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, ArrowUpDown, X } from "lucide-react";
import { useShop, Product } from "@/context/ShopContext";
import ProductCard from "./ProductCard";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Image from "next/image";

// Map category slugs to their banner images
const CATEGORY_IMAGES: Record<string, string> = {
  honey: "/images/categories/honey.png",
  "dry-fruits": "/images/categories/dry-fruits.png",
  dates: "/images/categories/dates.png",
  spices: "/images/categories/spices.png",
  chocolates: "/images/categories/chocolates.png",
  "imported-foods": "/images/categories/imported-foods.png",
  "perfumes-saffron": "/images/categories/perfumes-saffron.png",
};

const getCategoryImage = (cat: { slug: string; imageUrl?: string | null }) => {
  const localDefault = CATEGORY_IMAGES[cat.slug] || CATEGORY_IMAGES["honey"];
  if (!cat.imageUrl) return localDefault;
  if (cat.imageUrl.startsWith("/images/categories/") && cat.imageUrl.endsWith(".jpg")) {
    return localDefault;
  }
  return cat.imageUrl;
};

interface ShopClientProps {
  categories: Array<{ id: string; name: string; slug: string; imageUrl?: string | null }>;
  products: Product[];
}

function ShopContent({ categories, products }: ShopClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  // URL state sync
  const initialCategory = searchParams.get("category") || "all";
  
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("featured");

  // Sync state if URL search params change
  useEffect(() => {
    const urlCategory = searchParams.get("category") || "all";
    queueMicrotask(() => {
      setSelectedCategory(urlCategory);
    });
  }, [searchParams]);

  // Handle category chip click
  const handleCategorySelect = (categorySlug: string) => {
    setSelectedCategory(categorySlug);
    const params = new URLSearchParams(searchParams.toString());
    if (categorySlug === "all") {
      params.delete("category");
    } else {
      params.set("category", categorySlug);
    }
    router.replace(`/shop?${params.toString()}`, { scroll: false });
  };

  // Filtered & Sorted products computation
  const processedProducts = useMemo(() => {
    let result = [...products];

    // 1. Category Filter
    if (selectedCategory !== "all") {
      result = result.filter(
        (p) => p.category?.slug === selectedCategory || p.categoryId === selectedCategory
      );
    }

    // 2. Search Query Filter
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          (p.teluguName && p.teluguName.toLowerCase().includes(query)) ||
          (p.description && p.description.toLowerCase().includes(query))
      );
    }

    // 3. Sorting
    if (sortBy === "price-asc") {
      result.sort((a, b) => a.priceINR - b.priceINR);
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => b.priceINR - a.priceINR);
    } else {
      // "featured" — group by category in sidebar order, original DB order within each group
      const CATEGORY_ORDER: Record<string, number> = {
        "honey": 0,
        "honey-saffron": 0,
        "honey-and-saffron": 0,
        "dry-fruits": 1,
        "dryfuits": 1,
        "dates": 2,
        "spices": 3,
        "spices-masala": 3,
        "chocolates": 4,
        "chocolates-candy": 4,
        "chocolates-and-candy": 4,
        "imported-foods": 5,
        "imported": 5,
        "perfume": 6,
      };
      const getCatOrder = (p: Product) => {
        const slug = (p.category?.slug || p.categoryId || "").toLowerCase();
        // Check for partial match
        for (const key of Object.keys(CATEGORY_ORDER)) {
          if (slug.includes(key)) return CATEGORY_ORDER[key];
        }
        return 99;
      };
      result.sort((a, b) => getCatOrder(a) - getCatOrder(b));
    }

    return result;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const clearFilters = () => {
    setSearchQuery("");
    handleCategorySelect("all");
    setSortBy("featured");
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-brown font-sans relative">
      <div className="grain absolute inset-0 pointer-events-none"></div>
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 pt-[110px] md:pt-32">
        {/* Header Title */}
        <div className="text-center md:text-left mb-10">
          <span className="text-xs font-black uppercase text-brand-gold tracking-[0.25em]">Our Catalog</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase mt-1 text-brand-brown">Gourmet Collections</h1>
          <p className="text-sm text-brand-gold/75 mt-2 font-medium">
            Explore our select imports and freshly packaged food items.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-[#F5EBE6]/40 border border-brand-brown/10 rounded-2xl p-4 md:p-6 mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between shadow-sm">
          {/* Search Box */}
          <div className="relative flex-grow max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-brown/40" />
            <input
              type="text"
              placeholder="Search dry fruits, dates, chocolates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-brand-cream border border-brand-brown/10 rounded-full text-sm text-brand-brown placeholder-brand-brown/40 focus:outline-none focus:border-brand-gold transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-brand-brown/40 hover:text-brand-brown cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Sorters and Status */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4.5 w-4.5 text-brand-gold" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-brand-cream border border-brand-gold/20 text-brand-gold text-sm py-2 px-3.5 rounded-full focus:outline-none focus:border-brand-gold cursor-pointer shadow-sm"
              >
                <option value="featured">Sort by: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
            
            <div className="text-xs text-brand-gold/70 font-semibold font-mono">
              Showing {processedProducts.length} of {products.length} products
            </div>
          </div>
        </div>

        {/* Layout: Sidebar + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Categories Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-brand-cream border border-brand-brown/10 p-5 rounded-2xl shadow-sm">
              <h3 className="font-display text-lg font-bold uppercase pb-3 border-b border-brand-brown/10 mb-4 flex items-center justify-between">
                <span>Categories</span>
                <SlidersHorizontal className="h-4 w-4 text-brand-gold" />
              </h3>


              {/* Category image cards */}
              <div className="flex overflow-x-auto lg:flex-col gap-3 pb-4 lg:pb-0 scrollbar-hide -mx-5 px-5 lg:mx-0 lg:px-0">
                {categories.map((cat) => {
                  const img = getCategoryImage(cat);
                  const isActive = selectedCategory === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => handleCategorySelect(cat.slug)}
                      className={`group w-[120px] lg:w-full flex-shrink-0 rounded-xl overflow-hidden text-left transition-all border cursor-pointer flex flex-col ${
                        isActive
                          ? "border-brand-brown shadow-md"
                          : "border-brand-brown/10 hover:border-brand-gold/40 hover:shadow-sm"
                      }`}
                    >
                      {img && (
                        <div className="relative w-full h-16 lg:h-20 overflow-hidden">
                          <img
                            src={img}
                            alt={cat.name}
                            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                              isActive ? "brightness-75" : "brightness-90 group-hover:brightness-100"
                            }`}
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (!target.dataset.fallback) {
                                target.dataset.fallback = "true";
                                const fallback = CATEGORY_IMAGES[cat.slug];
                                if (fallback) {
                                  target.src = fallback;
                                }
                              }
                            }}
                          />
                          {isActive && (
                            <div className="absolute inset-0 bg-brand-brown/30" />
                          )}
                        </div>
                      )}
                      <div
                        className={`flex-grow flex items-center justify-center px-2 py-2 lg:px-3 lg:py-2 text-[10px] lg:text-xs font-black uppercase tracking-wider text-center lg:text-left ${
                          isActive
                            ? "bg-brand-brown text-brand-cream"
                            : "bg-brand-cream text-brand-brown group-hover:bg-brand-beige"
                        }`}
                      >
                        {cat.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-9">
            {processedProducts.length === 0 ? (
              <div className="bg-brand-cream border border-brand-brown/10 rounded-2xl p-16 text-center shadow-sm">
                <h3 className="font-display text-2xl font-bold uppercase mb-2">No Products Found</h3>
                <p className="text-sm text-brand-brown/65 mb-6 font-medium">
                  We couldn&apos;t find any products matching your search or filters. Try adjusting your query.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-2.5 bg-brand-brown hover:bg-brand-gold text-brand-cream hover:text-brand-cream text-xs font-bold uppercase tracking-wider rounded-full transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                {processedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function ShopClient(props: ShopClientProps) {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-brand-cream text-brand-brown font-serif text-lg">
        Loading Gourmet Shop...
      </div>
    }>
      <ShopContent {...props} />
    </Suspense>
  );
}
