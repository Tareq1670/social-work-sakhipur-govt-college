import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const protectedPaths = [
  "/dashboard",
  "/profile",
  "/blogs/create",
  "/assignments",
  "/routine",
];

export function proxy(request) {
  const { pathname } = request.nextUrl;

  if (!protectedPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  if (!getSessionCookie(request)) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.search = "";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/blogs/create/:path*",
    "/assignments/:path*",
    "/routine/:path*",
  ],
};
