import { NextResponse, type NextRequest } from "next/server";

import { isAdminInternalPath } from "@/lib/admin-routing";

const PUBLIC_FILE = /\.(.*)$/;
const ADMIN_NOT_FOUND_PATH = "/admin-not-found";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host")?.split(":")[0];
  const adminHost = process.env.NEXT_PUBLIC_ADMIN_HOST ?? "admin.getlend.dev";
  const isStaticOrApiPath =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    PUBLIC_FILE.test(pathname);

  if (isAdminInternalPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = ADMIN_NOT_FOUND_PATH;
    return NextResponse.rewrite(url);
  }

  if (
    host === adminHost &&
    !isStaticOrApiPath
  ) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
