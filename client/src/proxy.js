import { NextResponse } from 'next/server';

export function proxy(request) {

  const token = request.cookies.get("jwtCookies")?.value;
  const pathname = request.nextUrl.pathname;  
    
  const protectedRoutes = ["/chat", "/profile", "/settings"];
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (pathname === "/login" && token) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/chat/:path*",
    "/login"
  ],
};