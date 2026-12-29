import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const clerkOn = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

const isProtected = createRouteMatcher([
  "/dashboard(.*)",
  "/editor(.*)",
  "/api/generate(.*)",
  "/api/projects(.*)",
  "/api/billing(.*)",
  "/api/orgs(.*)",
]);

const clerkProxy = clerkMiddleware(async (auth, request) => {
  if (isProtected(request)) {
    await auth.protect();
  }
});

export default function proxy(request: NextRequest, event: unknown) {
  if (clerkOn) {
    return clerkProxy(request, event as never);
  }

  const path = request.nextUrl.pathname;
  const needsAuth =
    path.startsWith("/dashboard") ||
    path.startsWith("/editor") ||
    path.startsWith("/api/generate") ||
    path.startsWith("/api/projects") ||
    path.startsWith("/api/billing") ||
    path.startsWith("/api/orgs");

  if (needsAuth && !request.cookies.get("folio_demo_session")?.value) {
    if (path.startsWith("/api/")) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }
    const signIn = new URL("/sign-in", request.url);
    signIn.searchParams.set("next", path);
    return NextResponse.redirect(signIn);
  }

  const response = NextResponse.next();
  if (request.nextUrl.searchParams.get("swarm")) {
    response.cookies.set("folio_simulated", "1", { path: "/" });
    response.cookies.set(
      "folio_persona",
      request.nextUrl.searchParams.get("swarm") || "persona",
      { path: "/" },
    );
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
