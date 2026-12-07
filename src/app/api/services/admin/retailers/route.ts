import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";

function sanitizeRetailer(r: {
  id: string;
  name: string;
  username: string;
  phone: string;
  notes: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: r.id,
    name: r.name,
    username: r.username,
    phone: r.phone,
    notes: r.notes,
    isActive: r.isActive,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export async function GET() {
  try {
    const retailers = await prisma.serviceRetailer.findMany({
      orderBy: [{ createdAt: "desc" }],
    });
    return NextResponse.json({
      success: true,
      retailers: retailers.map(sanitizeRetailer),
    });
  } catch (err) {
    console.error("Fetch retailers error:", err);
    return NextResponse.json(
      { error: "Failed to load retailers" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const phone = String(body.phone || "").trim();
    const notes = String(body.notes || "").trim();
    const isActive = body.isActive !== undefined ? Boolean(body.isActive) : true;

    if (!name || !username || password.length < 4) {
      return NextResponse.json(
        {
          error:
            "Retailer name, username, and password (min 4 characters) are required.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.serviceRetailer.findUnique({
      where: { username },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A retailer with this username already exists." },
        { status: 409 }
      );
    }

    const passwordHash = crypto
      .createHash("sha256")
      .update(password)
      .digest("hex");

    const created = await prisma.serviceRetailer.create({
      data: {
        name,
        username,
        passwordHash,
        phone,
        notes,
        isActive,
      },
    });

    return NextResponse.json({
      success: true,
      retailer: sanitizeRetailer(created),
    });
  } catch (err) {
    console.error("Create retailer error:", err);
    return NextResponse.json(
      { error: "Failed to create retailer" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "Missing retailer id" }, { status: 400 });
    }

    const nextUsername =
      body.username !== undefined
        ? String(body.username).trim().toLowerCase()
        : undefined;
    const nextPassword =
      body.password !== undefined ? String(body.password) : "";

    if (nextUsername !== undefined && !nextUsername) {
      return NextResponse.json(
        { error: "Username cannot be empty" },
        { status: 400 }
      );
    }
    if (nextPassword && nextPassword.length < 4) {
      return NextResponse.json(
        { error: "New password must be at least 4 characters" },
        { status: 400 }
      );
    }

    if (nextUsername) {
      const clash = await prisma.serviceRetailer.findFirst({
        where: { username: nextUsername, id: { not: id } },
      });
      if (clash) {
        return NextResponse.json(
          { error: "Another retailer already uses that username." },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.serviceRetailer.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(nextUsername !== undefined ? { username: nextUsername } : {}),
        ...(nextPassword
          ? {
              passwordHash: crypto
                .createHash("sha256")
                .update(nextPassword)
                .digest("hex"),
            }
          : {}),
        ...(body.phone !== undefined
          ? { phone: String(body.phone).trim() }
          : {}),
        ...(body.notes !== undefined
          ? { notes: String(body.notes).trim() }
          : {}),
        ...(body.isActive !== undefined
          ? { isActive: Boolean(body.isActive) }
          : {}),
      },
    });

    return NextResponse.json({
      success: true,
      retailer: sanitizeRetailer(updated),
    });
  } catch (err) {
    console.error("Update retailer error:", err);
    return NextResponse.json(
      { error: "Failed to update retailer" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing retailer id" }, { status: 400 });
    }
    await prisma.serviceRetailer.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete retailer error:", err);
    return NextResponse.json(
      { error: "Failed to delete retailer" },
      { status: 500 }
    );
  }
}
