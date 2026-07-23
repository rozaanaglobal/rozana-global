import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { signAdminToken } from "@/lib/auth";
import crypto from "crypto";

// Basic brute-force rate limiter map
const loginAttempts = new Map<string, { count: number; windowStart: number }>();
const BRUTE_FORCE_WINDOW = 15 * 60 * 1000; // 15 minutes
const MAX_LOGIN_ATTEMPTS = 5; // limit to 5 tries

function isBruteForceLimit(ip: string): boolean {
  const now = Date.now();
  const attempt = loginAttempts.get(ip);

  if (!attempt) {
    loginAttempts.set(ip, { count: 1, windowStart: now });
    return false;
  }

  if (now - attempt.windowStart > BRUTE_FORCE_WINDOW) {
    loginAttempts.set(ip, { count: 1, windowStart: now });
    return false;
  }

  attempt.count += 1;
  return attempt.count > MAX_LOGIN_ATTEMPTS;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";

  if (isBruteForceLimit(ip)) {
    return NextResponse.json(
      { error: "Too many login attempts. Locked out for 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    // Lookup user in DB
    console.log("[LOGIN DEBUG] Email input:", email, "Trimmed & Lowercase:", email.trim().toLowerCase());
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      console.log("[LOGIN DEBUG] User not found in DB");
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (user.role !== "ADMIN") {
      console.log("[LOGIN DEBUG] User role is not ADMIN, is:", user.role);
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Verify hashed password using native Node crypto WebCrypto digest
    const hash = crypto.createHash("sha256").update(password).digest("hex");
    const isMatched = hash === user.password;
    console.log("[LOGIN DEBUG] Password match result:", isMatched, "Input hash:", hash, "DB hash:", user.password);

    if (!isMatched) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Sign admin token
    const token = await signAdminToken();

    const response = NextResponse.json({ success: true, message: "Logged in successfully" });

    // Set secure HTTP-only cookie
    response.cookies.set({
      name: "admin-session",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24, // 24 hours
    });

    // Clear login attempts on success
    loginAttempts.delete(ip);

    return response;
  } catch (err) {
    console.error("Login route error:", err);
    return NextResponse.json({ error: "An unexpected error occurred during login." }, { status: 500 });
  }
}
