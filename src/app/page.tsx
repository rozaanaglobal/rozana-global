/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import prisma from "@/lib/prisma";
import HomePageClient from "@/components/HomePageClient";

import { fallbackCategories, fallbackProducts } from "@/lib/fallback-data";

const fallbackFeaturedProducts = fallbackProducts.filter((p) => p.isFeatured);


export const revalidate = 30; // Revalidate every 30 seconds

export default async function Home() {
  let categories: Array<{ id: string; name: string; slug: string; imageUrl: string | null }> = fallbackCategories;
  let featuredProducts: any[] = fallbackFeaturedProducts;

  try {
    // 1. Fetch categories from DB
    const dbCategories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    if (dbCategories.length > 0) {
      categories = dbCategories;
    }

    // 2. Fetch featured products with category relations
    const dbFeatured = await prisma.product.findMany({
      where: {
        isFeatured: true,
        isActive: true,
      },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
      orderBy: [
        { sortOrder: "asc" },
        { name: "asc" }
      ],
      take: 8,
    });

    if (dbFeatured.length > 0) {
      featuredProducts = dbFeatured.map((item) => ({
        id: item.id,
        name: item.name,
        teluguName: item.teluguName,
        description: item.description,
        imageUrl: item.imageUrl,
        images: item.images,
        variants: item.variants,
        sortOrder: item.sortOrder,
        packWeight: item.packWeight,
        weightUnit: item.weightUnit,
        priceINR: item.priceINR,
        priceKWD: item.priceKWD,
        slashPriceINR: item.slashPriceINR,
        promoBanner: item.promoBanner,
        stock: item.stock,
        isFeatured: item.isFeatured,
        isActive: item.isActive,
        categoryId: item.categoryId,
        category: item.category,
      }));
    }
  } catch (error) {
    console.warn("Database connection issue. Using fallback mock static seed data.", error);
  }

  let globalPromoBanner = "🚚 Express Shipping Across India  |  WhatsApp Orders: +91 6300 859 856  |  Ships to Kuwait 🇰🇼";
  let kuwaitBanner = null;
  let heroImages = null;
  try {
    const bannerSetting = await prisma.globalSetting.findUnique({
      where: { key: "PROMO_BANNER" },
    });
    if (bannerSetting && bannerSetting.value) {
      globalPromoBanner = bannerSetting.value;
    }

    const kbSetting = await prisma.globalSetting.findUnique({
      where: { key: "KUWAIT_BANNER" },
    });
    if (kbSetting && kbSetting.value) {
      try {
        kuwaitBanner = JSON.parse(kbSetting.value);
      } catch (e) {}
    }

    const heroSetting = await prisma.globalSetting.findUnique({
      where: { key: "HERO_IMAGES" },
    });
    if (heroSetting && heroSetting.value) {
      try {
        heroImages = JSON.parse(heroSetting.value);
      } catch (e) {}
    }
  } catch (err) {
    // ignore
  }

  return (
    <HomePageClient
      categories={categories}
      featuredProducts={featuredProducts}
      globalPromoBanner={globalPromoBanner}
      kuwaitBanner={kuwaitBanner}
      heroImages={heroImages}
    />
  );
}
