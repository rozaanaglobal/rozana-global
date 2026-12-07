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

  // Protect all /services/admin routes except /services/admin/login
  if (path.startsWith("/services/admin") && path !== "/services/admin/login") {
    const servicesCookie = request.cookies.get("services-admin-session")?.value;
    const adminCookie = request.cookies.get("admin-session")?.value;
    const token = servicesCookie || adminCookie;

    if (!token) {
      return NextResponse.redirect(new URL("/services/admin/login", request.url));
    }

    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      if (
        payload.role !== "SERVICES_ADMIN" &&
        payload.role !== "SERVICES_RETAILER" &&
        payload.role !== "ADMIN"
      ) {
        return NextResponse.redirect(new URL("/services/admin/login", request.url));
      }
      return NextResponse.next();
    } catch {
      const response = NextResponse.redirect(
        new URL("/services/admin/login", request.url)
      );
      response.cookies.delete("services-admin-session");
      return response;
    }
  }

  // Protect /api/services/admin/* routes except login/logout
  if (
    path.startsWith("/api/services/admin") &&
    path !== "/api/services/admin/login" &&
    path !== "/api/services/admin/logout"
  ) {
    const servicesCookie = request.cookies.get("services-admin-session")?.value;
    const adminCookie = request.cookies.get("admin-session")?.value;
    const token = servicesCookie || adminCookie;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      const role = String(payload.role || "");
      const isMasterOnlyPath =
        path.startsWith("/api/services/admin/retailers") ||
        path.startsWith("/api/services/admin/credentials");

      if (isMasterOnlyPath) {
        if (role !== "SERVICES_ADMIN" && role !== "ADMIN") {
          return NextResponse.json({ error: "Forbidden: Master admin required" }, { status: 403 });
        }
      } else if (
        role !== "SERVICES_ADMIN" &&
        role !== "SERVICES_RETAILER" &&
        role !== "ADMIN"
      ) {
        return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
      }
      return NextResponse.next();
    } catch {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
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
    } catch {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/services/admin/:path*",
    "/api/services/admin/:path*",
  ],
};
