import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "rozana-global-super-secret-key-change-in-prod-2026"
);

export async function signAdminToken() {
  return await new SignJWT({ role: "ADMIN" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);
}

export async function signServicesAdminToken(
  username: string,
  accountType: "MASTER" | "RETAILER" = "MASTER",
  displayName?: string
) {
  return await new SignJWT({
    role: accountType === "RETAILER" ? "SERVICES_RETAILER" : "SERVICES_ADMIN",
    username,
    accountType,
    displayName: displayName || username,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);
}

export async function verifyAdminToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload.role === "ADMIN";
  } catch {
    return false;
  }
}

export async function verifyServicesAdminToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return (
      payload.role === "SERVICES_ADMIN" ||
      payload.role === "SERVICES_RETAILER" ||
      payload.role === "ADMIN"
    );
  } catch {
    return false;
  }
}

export async function getServicesSessionInfo(token?: string | null): Promise<{
  authenticated: boolean;
  accountType: "MASTER" | "RETAILER";
  username: string;
  displayName: string;
}> {
  if (!token) {
    return {
      authenticated: false,
      accountType: "RETAILER",
      username: "",
      displayName: "",
    };
  }
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const role = String(payload.role || "");
    if (role === "ADMIN") {
      return {
        authenticated: true,
        accountType: "MASTER",
        username: "admin@rozanaglobal.com",
        displayName: "Master Admin",
      };
    }
    if (role === "SERVICES_ADMIN") {
      return {
        authenticated: true,
        accountType: "MASTER",
        username: String(payload.username || "servicesadmin"),
        displayName: String(payload.displayName || payload.username || "Master Admin"),
      };
    }
    if (role === "SERVICES_RETAILER") {
      return {
        authenticated: true,
        accountType: "RETAILER",
        username: String(payload.username || ""),
        displayName: String(payload.displayName || payload.username || "Retailer"),
      };
    }
  } catch {
    // invalid token
  }
  return {
    authenticated: false,
    accountType: "RETAILER",
    username: "",
    displayName: "",
  };
}
