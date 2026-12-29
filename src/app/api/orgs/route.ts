import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";
import { clerkEnabled } from "@/lib/env";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (clerkEnabled()) {
    return NextResponse.json(
      { error: "Use the Clerk organization switcher." },
      { status: 400 },
    );
  }
  const body = (await request.json()) as { orgId?: string | null };
  if (body.orgId) {
    const membership = await prisma.membership.findUnique({
      where: {
        userId_organizationId: { userId: user.id, organizationId: body.orgId },
      },
    });
    if (!membership) {
      return NextResponse.json({ error: "You are not on that team." }, { status: 403 });
    }
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { activeOrgId: body.orgId ?? null },
  });
  return NextResponse.json({ ok: true, activeOrgId: body.orgId ?? null });
}
