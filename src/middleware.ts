import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "rozana-global-super-secret-key-change-in-prod-2026"
);

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Protect all /admin routes except /admin/login
  if (path.startsWith("/admin") && path !== "/admin/login") {
    const sessionCookie = request.cookies.get("admin-session")?.value;

    if (!sessionCookie) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    try {
      const { payload } = await jwtVerify(sessionCookie, JWT_SECRET);
      if (payload.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/admin/login", request.url));
      }
      return NextResponse.next();
    } catch (err) {
      console.warn("Middleware: Invalid admin session token.", err);
      // Delete cookie and redirect
      const response = NextResponse.redirect(new URL("/admin/login", request.url));
      response.cookies.delete("admin-session");
      return response;
    }
  }

  // Protect administrative API routes
  if (path.startsWith("/api/admin")) {
    const sessionCookie = request.cookies.get("admin-session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    try {
      const { payload } = await jwtVerify(sessionCookie, JWT_SECRET);
      if (payload.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
      }
      return NextResponse.next();
    } catch (err) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
