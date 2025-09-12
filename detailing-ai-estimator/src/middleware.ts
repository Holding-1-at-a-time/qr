import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher(['/']);
const isAdminRoute = createRouteMatcher(['/admin(.*)']);
const isAnalyticsRoute = createRouteMatcher(['/analytics(.*)']);

export default clerkMiddleware((auth, request) => {
  const { sessionClaims } = auth();

  if (isAdminRoute(request)) {
    if (sessionClaims?.metadata.role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  if (isAnalyticsRoute(request)) {
    const role = sessionClaims?.metadata.role;
    if (role !== 'admin' && role !== 'member') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  if (!isPublicRoute(request)) {
    auth().protect();
  }
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
