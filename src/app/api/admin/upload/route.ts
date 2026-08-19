import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const dataUri = `data:${file.type};base64,${base64}`;

    const isPdf = file.type === "application/pdf" || file.name?.toLowerCase().endsWith(".pdf");

    if (isPdf) {
      const sanitizedBaseName = (file.name || "catalog")
        .replace(/\.[^/.]+$/, "")
        .replace(/[^a-zA-Z0-9_-]/g, "_");

      const result = await cloudinary.uploader.upload(dataUri, {
        folder: "rozana-global/documents",
        resource_type: "auto",
        public_id: `${sanitizedBaseName}_${Date.now()}`,
      });

      return NextResponse.json({
        success: true,
        fileUrl: result.secure_url,
        url: result.secure_url,
        imageUrl: result.secure_url,
        fileName: file.name,
      });
    }

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: "rozana-global/products",
      resource_type: "image",
      transformation: [
        { width: 1200, height: 1200, crop: "limit", quality: "auto:good", fetch_format: "auto" }
      ],
    });

    return NextResponse.json({
      success: true,
      imageUrl: result.secure_url,
      fileUrl: result.secure_url,
      url: result.secure_url,
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { imageUrl } = await request.json();
    if (!imageUrl || !imageUrl.includes("cloudinary.com")) {
      // Not a Cloudinary URL — just ignore, product DB delete handles the rest
      return NextResponse.json({ success: true });
    }

    // Extract public_id from URL e.g. .../rozana-global/products/abc123
    const matches = imageUrl.match(/\/v\d+\/(.+)\.\w+$/);
    if (matches && matches[1]) {
      await cloudinary.uploader.destroy(matches[1]);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    return NextResponse.json({ error: "Failed to delete image" }, { status: 500 });
  }
}

