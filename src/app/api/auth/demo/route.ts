import { NextResponse } from "next/server";
import { clerkEnabled } from "@/lib/env";
import { prisma } from "@/lib/db";
import {
  DEMO_COOKIE,
  DEMO_USER_ID,
  encodeDemoSession,
} from "@/lib/auth/session";
import { trackServer } from "@/lib/analytics/server";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";

function cookieResponse(session: { userId: string; email: string; name: string }) {
  const response = NextResponse.json({ ok: true, user: session });
  response.cookies.set(DEMO_COOKIE, encodeDemoSession(session), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}

export async function POST(request: Request) {
  if (clerkEnabled()) {
    return NextResponse.json(
      { error: "Clerk is configured. Use the Clerk sign-in flow." },
      { status: 400 },
    );
  }

  const contentType = request.headers.get("content-type") || "";
  let action = "sign-in";
  let email = "editor@folio.local";
  let name = "Demo Editor";

  if (contentType.includes("application/json")) {
    const body = (await request.json()) as {
      action?: string;
      email?: string;
      name?: string;
    };
    action = body.action || action;
    email = body.email?.trim() || email;
    name = body.name?.trim() || name;
  } else {
    const form = await request.formData();
    action = String(form.get("action") || "signout");
  }

  if (action === "signout") {
    const response = NextResponse.redirect(new URL("/", request.url), 303);
    response.cookies.set(DEMO_COOKIE, "", { path: "/", maxAge: 0 });
    return response;
  }

  const userId =
    email === "editor@folio.local"
      ? DEMO_USER_ID
      : `user_demo_${email.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;

  const existing = await prisma.user.findUnique({ where: { id: userId } });
  await prisma.user.upsert({
    where: { id: userId },
    update: { email, name },
    create: { id: userId, email, name },
  });

  if (!existing) {
    await trackServer(userId, ANALYTICS_EVENTS.signup, { method: "demo" });
  }

  return cookieResponse({ userId, email, name });
}
