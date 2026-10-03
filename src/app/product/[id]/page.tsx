/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import ProductDetailClient from "@/components/ProductDetailClient";

import { fallbackProducts } from "@/lib/fallback-data";


export const revalidate = 30; // Revalidate every 30 seconds

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetail({ params }: PageProps) {
  const { id } = await params;
  let product: any = null;
  let relatedProducts: any[] = [];

  try {
    // 1. Query main product
    const dbProduct = await prisma.product.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });

    if (dbProduct) {
      product = {
        id: dbProduct.id,
        name: dbProduct.name,
        teluguName: dbProduct.teluguName,
        description: dbProduct.description,
        imageUrl: dbProduct.imageUrl,
        images: dbProduct.images,
        variants: dbProduct.variants,
        packWeight: dbProduct.packWeight,
        weightUnit: dbProduct.weightUnit,
        priceINR: dbProduct.priceINR,
        priceKWD: dbProduct.priceKWD,
        slashPriceINR: dbProduct.slashPriceINR,
        promoBanner: dbProduct.promoBanner,
        stock: dbProduct.stock,
        isFeatured: dbProduct.isFeatured,
        isActive: dbProduct.isActive,
        categoryId: dbProduct.categoryId,
        category: dbProduct.category,
      };

      // 2. Query related products
      const dbRelated = await prisma.product.findMany({
        where: {
          categoryId: dbProduct.categoryId,
          id: { not: dbProduct.id },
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
        take: 4,
      });

      relatedProducts = dbRelated.map((item) => ({
        id: item.id,
        name: item.name,
        teluguName: item.teluguName,
        description: item.description,
        imageUrl: item.imageUrl,
        images: item.images,
        variants: item.variants,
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
    console.warn("Database error during product detail fetch. Trying fallback list.", error);
  }

  // Fallback search if database query yields null
  if (!product) {
    const fallbackMatch = fallbackProducts.find((p) => p.id === id);
    if (fallbackMatch) {
      product = fallbackMatch;
      relatedProducts = fallbackProducts.filter(
        (p) => p.categoryId === fallbackMatch.categoryId && p.id !== fallbackMatch.id
      ).slice(0, 4);
    }
  }

  if (!product) {
    notFound();
  }

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}
