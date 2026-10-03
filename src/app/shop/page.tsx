/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import prisma from "@/lib/prisma";
import ShopClient from "@/components/ShopClient";

import { fallbackCategories, fallbackProducts } from "@/lib/fallback-data";


export const revalidate = 30; // Revalidate every 30 seconds

export default async function Shop() {
  let categories: Array<{ id: string; name: string; slug: string; imageUrl?: string | null }> = fallbackCategories;
  let products: any[] = fallbackProducts;

  try {
    // 1. Fetch categories
    const dbCategories = await prisma.category.findMany({
      orderBy: { createdAt: "asc" },
    });
    if (dbCategories.length > 0) {
      categories = dbCategories;
    }

    // 2. Fetch active products with category
    const dbProducts = await prisma.product.findMany({
      where: {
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
    });

    if (dbProducts.length > 0) {
      products = dbProducts.map((item) => ({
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
    console.warn("Database connection issue. Shop using mock static fallback data.", error);
  }

  return (
    <ShopClient
      categories={categories}
      products={products}
    />
  );
}
