import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createServiceItem,
  deleteServiceBooking,
  deleteServiceItem,
  fetchServicesCatalog,
  fetchServicesSettings,
  listServiceBookings,
  saveServicesSettings,
  updateServiceBookingStatus,
  updateServiceItem,
} from "@/lib/services-repo";

export async function GET() {
  try {
    const [services, settings, bookings] = await Promise.all([
      fetchServicesCatalog(true),
      fetchServicesSettings(),
      listServiceBookings(),
    ]);

    return NextResponse.json({
      success: true,
      services,
      contact: settings.contact,
      limitations: settings.limitations,
      bookings,
    });
  } catch (err) {
    console.error("Admin fetch services error:", err);
    return NextResponse.json({ error: "Failed to load services" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      title,
      category,
      badge,
      description,
      features,
      icon,
      sortOrder,
      imageUrl,
      whatsappMessage,
      isActive,
    } = body;

    if (!title?.trim() || !category?.trim() || !description?.trim()) {
      return NextResponse.json(
        { error: "Title, category, and description are required" },
        { status: 400 }
      );
    }

    const parsedFeatures = Array.isArray(features)
      ? features.map((f) => String(f).trim()).filter(Boolean)
      : typeof features === "string"
        ? features
            .split("\n")
            .map((f) => f.trim())
            .filter(Boolean)
        : [];

    const service = await createServiceItem({
      title: title.trim(),
      category: category.trim(),
      badge: badge?.trim() || null,
      description: description.trim(),
      features: parsedFeatures,
      icon: icon?.trim() || "Globe",
      sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
      imageUrl: imageUrl?.trim() || "",
      whatsappMessage: whatsappMessage?.trim() || null,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    revalidatePath("/services");
    revalidatePath("/admin/services");
    return NextResponse.json({ success: true, service });
  } catch (err) {
    console.error("Admin create service error:", err);
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    // Update contact config or limitations
    if (body.type === "settings") {
      const saved = await saveServicesSettings({
        contact: body.contact,
        limitations: body.limitations,
      });
      revalidatePath("/services");
      revalidatePath("/admin/services");
      return NextResponse.json({ success: true, ...saved });
    }

    // Update booking status
    if (body.type === "bookingStatus") {
      const { id, status } = body;
      if (!id || !status) {
        return NextResponse.json({ error: "Missing booking id or status" }, { status: 400 });
      }
      const booking = await updateServiceBookingStatus(id, status);
      if (!booking) {
        return NextResponse.json({ error: "Booking not found" }, { status: 404 });
      }
      revalidatePath("/services");
      revalidatePath("/admin/services");
      return NextResponse.json({ success: true, booking });
    }

    // Update service item
    const {
      id,
      title,
      category,
      badge,
      description,
      features,
      icon,
      sortOrder,
      imageUrl,
      whatsappMessage,
      isActive,
    } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing service id" }, { status: 400 });
    }

    const parsedFeatures = Array.isArray(features)
      ? features.map((f) => String(f).trim()).filter(Boolean)
      : typeof features === "string"
        ? features
            .split("\n")
            .map((f) => f.trim())
            .filter(Boolean)
        : undefined;

    const service = await updateServiceItem(id, {
      ...(title !== undefined ? { title: String(title).trim() } : {}),
      ...(category !== undefined ? { category: String(category).trim() } : {}),
      ...(badge !== undefined ? { badge: badge ? String(badge).trim() : null } : {}),
      ...(description !== undefined ? { description: String(description).trim() } : {}),
      ...(parsedFeatures !== undefined ? { features: parsedFeatures } : {}),
      ...(icon !== undefined ? { icon: String(icon).trim() || "Globe" } : {}),
      ...(sortOrder !== undefined ? { sortOrder: Number(sortOrder) || 0 } : {}),
      ...(imageUrl !== undefined ? { imageUrl: String(imageUrl).trim() } : {}),
      ...(whatsappMessage !== undefined
        ? { whatsappMessage: whatsappMessage ? String(whatsappMessage).trim() : null }
        : {}),
      ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
    });

    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    revalidatePath("/services");
    revalidatePath("/admin/services");
    return NextResponse.json({ success: true, service });
  } catch (err) {
    console.error("Admin update service error:", err);
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    if (type === "booking") {
      await deleteServiceBooking(id);
    } else {
      await deleteServiceItem(id);
    }

    revalidatePath("/services");
    revalidatePath("/admin/services");
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Admin delete service error:", err);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
