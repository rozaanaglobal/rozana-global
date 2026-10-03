import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: { category: true },
      orderBy: [
        { sortOrder: "asc" },
        { name: "asc" }
      ],
    });
    return NextResponse.json({ success: true, products });
  } catch (err) {
    console.error("Admin fetch products error:", err);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      teluguName,
      description,
      images,
      sortOrder,
      packWeight,
      weightUnit,
      priceINR,
      priceKWD,
      slashPriceINR,
      promoBanner,
      stock,
      isFeatured,
      isActive,
      categoryId,
      variants,
    } = body;

    if (!name || !categoryId || packWeight === undefined || !weightUnit || priceINR === undefined || priceKWD === undefined) {
      return NextResponse.json({ error: "Missing required product fields" }, { status: 400 });
    }

    const imagesArray = Array.isArray(images) ? images.filter(Boolean) : [];
    if (imagesArray.length < 1 || imagesArray.length > 5) {
      return NextResponse.json({ error: "Product must have between 1 and 5 images." }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        teluguName: teluguName ? teluguName.trim() : null,
        description: description ? description.trim() : null,
        imageUrl: imagesArray[0],
        images: imagesArray,
        sortOrder: sortOrder !== undefined ? parseInt(sortOrder) : 0,
        packWeight: parseFloat(packWeight),
        weightUnit: weightUnit.trim(),
        priceINR: parseFloat(priceINR),
        priceKWD: parseFloat(priceKWD),
        slashPriceINR: slashPriceINR != null && slashPriceINR !== "" ? parseFloat(slashPriceINR) : null,
        promoBanner: promoBanner ? promoBanner.trim() : null,
        stock: stock !== undefined ? parseInt(stock) : 100,
        isFeatured: !!isFeatured,
        isActive: !!isActive,
        categoryId,
        variants: variants || null,
      },
    });

    revalidatePath("/shop", "page");
    revalidatePath("/shop", "layout");
    revalidatePath("/", "page");
    revalidatePath("/", "layout");
    revalidatePath("/product/[id]", "page");
    return NextResponse.json({ success: true, product });
  } catch (err) {
    console.error("Admin create product error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const {
      id,
      name,
      teluguName,
      description,
      images,
      sortOrder,
      packWeight,
      weightUnit,
      priceINR,
      priceKWD,
      slashPriceINR,
      promoBanner,
      stock,
      isFeatured,
      isActive,
      categoryId,
      variants,
    } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing product ID" }, { status: 400 });
    }

    const updateData: Prisma.ProductUpdateInput = {};
    if (name) updateData.name = name.trim();
    if (teluguName !== undefined) updateData.teluguName = teluguName ? teluguName.trim() : null;
    if (description !== undefined) updateData.description = description ? description.trim() : null;
    
    if (images !== undefined) {
      const imagesArray = Array.isArray(images) ? images.filter(Boolean) : [];
      if (imagesArray.length < 1 || imagesArray.length > 5) {
        return NextResponse.json({ error: "Product must have between 1 and 5 images." }, { status: 400 });
      }
      updateData.images = imagesArray;
      updateData.imageUrl = imagesArray[0];
    }

    if (sortOrder !== undefined) {
      updateData.sortOrder = parseInt(sortOrder);
    }

    if (packWeight !== undefined) updateData.packWeight = parseFloat(packWeight);
    if (weightUnit !== undefined) updateData.weightUnit = weightUnit.trim();
    if (priceINR !== undefined) updateData.priceINR = parseFloat(priceINR);
    if (priceKWD !== undefined) updateData.priceKWD = parseFloat(priceKWD);
    if (slashPriceINR !== undefined) updateData.slashPriceINR = slashPriceINR != null && slashPriceINR !== "" ? parseFloat(slashPriceINR) : null;
    if (promoBanner !== undefined) updateData.promoBanner = promoBanner ? promoBanner.trim() : null;
    if (stock !== undefined) updateData.stock = parseInt(stock);
    if (isFeatured !== undefined) updateData.isFeatured = !!isFeatured;
    if (isActive !== undefined) updateData.isActive = !!isActive;
    if (categoryId !== undefined) updateData.category = { connect: { id: categoryId } };

    // Save variants exactly as received — each variant keeps its own price
    if (variants !== undefined) {
      updateData.variants = variants || null;
    }



    const product = await prisma.product.update({
      where: { id },
      data: updateData,
    });

    revalidatePath("/shop", "page");
    revalidatePath("/shop", "layout");
    revalidatePath("/", "page");
    revalidatePath("/", "layout");
    revalidatePath(`/product/${product.id}`, "page");
    revalidatePath("/product/[id]", "page");
    return NextResponse.json({ success: true, product });
  } catch (err) {
    console.error("Admin update product error:", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing product ID" }, { status: 400 });
    }

    await prisma.product.delete({
      where: { id },
    });

    revalidatePath("/shop", "page");
    revalidatePath("/shop", "layout");
    revalidatePath("/", "page");
    revalidatePath("/", "layout");
    revalidatePath("/product/[id]", "page");
    return NextResponse.json({ success: true, message: "Product deleted successfully" });
  } catch (err) {
    console.error("Admin delete product error:", err);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
