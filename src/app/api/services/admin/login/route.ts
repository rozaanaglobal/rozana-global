import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { signServicesAdminToken } from "@/lib/auth";

const loginAttempts = new Map<string, { count: number; windowStart: number }>();
const BRUTE_FORCE_WINDOW = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const attempt = loginAttempts.get(ip);
  if (!attempt || now - attempt.windowStart > BRUTE_FORCE_WINDOW) {
    loginAttempts.set(ip, { count: 1, windowStart: now });
    return false;
  }
  attempt.count += 1;
  return attempt.count > MAX_LOGIN_ATTEMPTS;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again in 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const { username, password } = await request.json();
    const inputUser = String(username || "").trim();
    const inputPass = String(password || "");

    if (!inputUser || !inputPass) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    const expectedUser =
      process.env.SERVICES_ADMIN_USERNAME || "servicesadmin";
    const expectedPass =
      process.env.SERVICES_ADMIN_PASSWORD || "RozanaServices@2026";

    let authenticated = false;

    // 1. Check custom credentials saved from inside /services/admin (if any)
    try {
      const customSetting = await prisma.globalSetting.findUnique({
        where: { key: "SERVICES_ADMIN_AUTH" },
      });
      if (customSetting?.value) {
        const parsed = JSON.parse(customSetting.value) as {
          username?: string;
          passwordHash?: string;
        };
        if (parsed.username && parsed.passwordHash) {
          const inputHash = crypto
            .createHash("sha256")
            .update(inputPass)
            .digest("hex");
          authenticated =
            inputUser.toLowerCase() === parsed.username.toLowerCase() &&
            inputHash === parsed.passwordHash;
        }
      } else {
        authenticated =
          inputUser.toLowerCase() === expectedUser.toLowerCase() &&
          inputPass === expectedPass;
      }
    } catch {
      authenticated =
        inputUser.toLowerCase() === expectedUser.toLowerCase() &&
        inputPass === expectedPass;
    }

    let accountType: "MASTER" | "RETAILER" = "MASTER";
    let displayName = inputUser;

    // Also accept main Admin DB credentials if entered
    if (!authenticated) {
      try {
        const dbUser = await prisma.user.findUnique({
          where: { email: inputUser.toLowerCase() },
        });
        if (dbUser && dbUser.role === "ADMIN") {
          const hash = crypto
            .createHash("sha256")
            .update(inputPass)
            .digest("hex");
          if (hash === dbUser.password) {
            authenticated = true;
            accountType = "MASTER";
            displayName = dbUser.name;
          }
        }
      } catch {
        // DB unavailable; env credentials remain authoritative
      }
    }

    // Check ServiceRetailer accounts
    if (!authenticated) {
      try {
        const retailer = await prisma.serviceRetailer.findUnique({
          where: { username: inputUser.toLowerCase() },
        });
        if (retailer) {
          const hash = crypto
            .createHash("sha256")
            .update(inputPass)
            .digest("hex");
          if (hash === retailer.passwordHash) {
            if (!retailer.isActive) {
              return NextResponse.json(
                { error: "This retailer account is currently inactive." },
                { status: 403 }
              );
            }
            authenticated = true;
            accountType = "RETAILER";
            displayName = retailer.name;
          }
        }
      } catch {
        // ignore if DB unavailable
      }
    }

    if (!authenticated) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = await signServicesAdminToken(
      inputUser,
      accountType,
      displayName
    );
    const response = NextResponse.json({
      success: true,
      message: "Signed in to Services Admin",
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

    loginAttempts.delete(ip);
    return response;
  } catch (err) {
    console.error("Services admin login error:", err);
    return NextResponse.json(
      { error: "Unable to complete login." },
      { status: 500 }
    );
  }
}
