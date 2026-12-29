import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";
import { clerkEnabled } from "@/lib/env";
import { trackServer } from "@/lib/analytics/server";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  if (clerkEnabled()) {
    return NextResponse.json({
      checkoutUrl: "/pricing",
      message:
        "Open Clerk Billing checkout from the pricing table once Billing is enabled in the Clerk dashboard. Folio reads the `pro` plan from the session.",
    });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { plan: "pro" },
  });
  await trackServer(user.id, ANALYTICS_EVENTS.upgrade, { method: "mock" });
  return NextResponse.json({ ok: true, plan: "pro" });
}
