import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { signServicesAdminToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { username, newPassword } = await request.json();
    const cleanUser = String(username || "").trim();
    const cleanPass = String(newPassword || "");

    if (!cleanUser || cleanPass.length < 6) {
      return NextResponse.json(
        {
          error:
            "Username is required and password must be at least 6 characters.",
        },
        { status: 400 }
      );
    }

    const passwordHash = crypto
      .createHash("sha256")
      .update(cleanPass)
      .digest("hex");

    await prisma.globalSetting.upsert({
      where: { key: "SERVICES_ADMIN_AUTH" },
      update: {
        value: JSON.stringify({ username: cleanUser, passwordHash }),
      },
      create: {
        key: "SERVICES_ADMIN_AUTH",
        value: JSON.stringify({ username: cleanUser, passwordHash }),
      },
    });

    const token = await signServicesAdminToken(cleanUser);
    const response = NextResponse.json({
      success: true,
      username: cleanUser,
      message: "Credentials updated.",
    });

    response.cookies.set({
      name: "services-admin-session",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (err) {
    console.error("Update services admin credentials error:", err);
    return NextResponse.json(
      { error: "Failed to update credentials." },
      { status: 500 }
    );
  }
}
