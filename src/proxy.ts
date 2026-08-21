import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const PUBLIC_PREFIXES = [
  "/",
  "/features",
  "/pricing",
  "/faq",
  "/about",
  "/terms",
  "/privacy",
  "/login",
  "/register-school",
  "/manifest.webmanifest",
  "/sw.js",
];

function isPublic(pathname: string) {
  if (PUBLIC_PREFIXES.includes(pathname)) return true;
  if (pathname.startsWith("/icons")) return true;
  if (pathname.startsWith("/api/v1/auth")) return true;
  if (pathname.startsWith("/api/v1/schools/register")) return true;
  if (pathname.startsWith("/api/qr")) return true;
  return false;
}

async function sessionFromRequest(request: NextRequest) {
  const token = request.cookies.get("ts_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(process.env.APP_SECRET || "dev-secret"),
    );
    return payload as { roles?: string[]; schoolId?: number | null };
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".") && !pathname.startsWith("/api")
  ) {
    return NextResponse.next();
  }

  const session = await sessionFromRequest(request);

  if (isPublic(pathname)) {
    if (session && (pathname === "/login" || pathname === "/register-school")) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (!session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ success: false, message: "Unauthenticated" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const roles = session.roles ?? [];
  if (pathname.startsWith("/super") && !roles.includes("super_admin")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  if (pathname.startsWith("/parent") && !roles.includes("parent") && !roles.includes("school_admin")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  if (pathname.startsWith("/student") && !roles.includes("student") && !roles.includes("school_admin")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
