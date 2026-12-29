import { clerkEnabled } from "@/lib/env";
import { prisma } from "@/lib/db";
import { DEMO_USER_ID, readDemoSession } from "@/lib/auth/session";

export type AppUser = {
  id: string;
  email: string;
  name: string;
  plan: "free" | "pro";
  activeOrgId: string | null;
  orgRole: "admin" | "member" | null;
  mocked: boolean;
};

async function upsertUser(input: {
  id: string;
  email: string;
  name: string;
}) {
  return prisma.user.upsert({
    where: { id: input.id },
    update: { email: input.email, name: input.name },
    create: {
      id: input.id,
      email: input.email,
      name: input.name,
    },
  });
}

async function ensureDemoOrg(userId: string) {
  const org = await prisma.organization.upsert({
    where: { id: "org_demo_pressroom" },
    update: {},
    create: {
      id: "org_demo_pressroom",
      name: "Pressroom Studio",
      slug: "pressroom-studio",
    },
  });
  await prisma.membership.upsert({
    where: {
      userId_organizationId: { userId, organizationId: org.id },
    },
    update: {},
    create: { userId, organizationId: org.id, role: "admin" },
  });
  return org;
}

export async function getCurrentUser(): Promise<AppUser | null> {
  if (clerkEnabled()) {
    const { auth, currentUser } = await import("@clerk/nextjs/server");
    const session = await auth();
    if (!session.userId) return null;
    const clerkUser = await currentUser();
    const email =
      clerkUser?.primaryEmailAddress?.emailAddress ||
      `${session.userId}@users.clerk`;
    const name =
      clerkUser?.fullName || clerkUser?.firstName || email.split("@")[0];
    const dbUser = await upsertUser({
      id: session.userId,
      email,
      name,
    });

    let plan: "free" | "pro" = dbUser.plan === "pro" ? "pro" : "free";
    try {
      if (session.has?.({ plan: "pro" })) plan = "pro";
    } catch {
      // Billing may be disabled in the Clerk dashboard.
    }
    if (plan !== dbUser.plan) {
      await prisma.user.update({
        where: { id: dbUser.id },
        data: { plan },
      });
    }

    const orgId = session.orgId ?? dbUser.activeOrgId;
    let orgRole: "admin" | "member" | null = null;
    if (orgId) {
      const orgName = session.orgSlug || "Team";
      await prisma.organization.upsert({
        where: { id: orgId },
        update: { name: orgName, slug: session.orgSlug || orgId },
        create: {
          id: orgId,
          name: orgName,
          slug: session.orgSlug || orgId,
        },
      });
      const role = session.orgRole === "org:admin" ? "admin" : "member";
      await prisma.membership.upsert({
        where: {
          userId_organizationId: { userId: dbUser.id, organizationId: orgId },
        },
        update: { role },
        create: { userId: dbUser.id, organizationId: orgId, role },
      });
      orgRole = role;
    }

    return {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      plan,
      activeOrgId: orgId ?? null,
      orgRole,
      mocked: false,
    };
  }

  const demo = await readDemoSession();
  if (!demo) return null;
  const dbUser = await upsertUser({
    id: demo.userId,
    email: demo.email,
    name: demo.name,
  });
  await ensureDemoOrg(dbUser.id);
  const membership = dbUser.activeOrgId
    ? await prisma.membership.findUnique({
        where: {
          userId_organizationId: {
            userId: dbUser.id,
            organizationId: dbUser.activeOrgId,
          },
        },
      })
    : null;

  return {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    plan: dbUser.plan === "pro" ? "pro" : "free",
    activeOrgId: dbUser.activeOrgId,
    orgRole: membership?.role === "admin" ? "admin" : membership ? "member" : null,
    mocked: true,
  };
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHENTICATED");
  }
  return user;
}

export { DEMO_USER_ID };
