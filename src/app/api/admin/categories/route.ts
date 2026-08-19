import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ success: true, categories });
  } catch (err) {
    console.error("Admin fetch categories error:", err);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, slug, imageUrl } = await req.json();
    if (!name || !slug) {
      return NextResponse.json({ error: "Name and slug are required" }, { status: 400 });
    }
    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        slug: slug.trim().toLowerCase().replace(/\s+/g, "-"),
        imageUrl: imageUrl || null,
      },
    });
    return NextResponse.json({ success: true, category });
  } catch (err: unknown) {
    console.error("Create category error:", err);
    if (typeof err === "object" && err !== null && "code" in err && (err as { code: string }).code === "P2002") {
      return NextResponse.json({ error: "A category with this slug already exists" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, name, slug } = await req.json();
    if (!id || !name) {
      return NextResponse.json({ error: "ID and name are required" }, { status: 400 });
    }
    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: name.trim(),
        ...(slug ? { slug: slug.trim().toLowerCase().replace(/\s+/g, "-") } : {}),
      },
    });
    return NextResponse.json({ success: true, category: updated });
  } catch (err: unknown) {
    console.error("Update category name error:", err);
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { id, imageUrl } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "Category ID is required" }, { status: 400 });
    }
    const updated = await prisma.category.update({
      where: { id },
      data: { imageUrl: imageUrl || null },
    });
    return NextResponse.json({ success: true, category: updated });
  } catch (err) {
    console.error("Admin update category error:", err);
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}
