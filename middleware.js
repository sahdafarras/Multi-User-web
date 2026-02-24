import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Proteksi halaman admin
    if (path.startsWith("/dashboard/admin") && token?.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard/user", req.url));
    }

    // Proteksi halaman user
    if (path.startsWith("/dashboard/user") && !token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Proteksi halaman cart (harus login)
    if (path.startsWith("/cart") && !token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Proteksi halaman orders (harus login)
    if (path.startsWith("/orders") && !token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Proteksi halaman profile (harus login)
    if (path.startsWith("/profile") && !token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Proteksi halaman checkout (harus login)
    if (path.startsWith("/checkout") && !token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/cart/:path*",
    "/orders/:path*",
    "/profile/:path*",
    "/checkout/:path*",
    "/admin/:path*",
    // JANGAN MASUKKAN /API/* DI SINI!
  ]
};