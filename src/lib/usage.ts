import { prisma } from "@/lib/db";
import { getPlanLimit } from "@/lib/flags";
import type { AppUser } from "@/lib/auth/current-user";

function monthStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function getMonthlyUsage(userId: string) {
  return prisma.usageEvent.count({
    where: { userId, createdAt: { gte: monthStart() } },
  });
}

export async function assertUsageAvailable(user: AppUser) {
  const used = await getMonthlyUsage(user.id);
  const limit = await getPlanLimit(user.plan, user.id);
  if (used >= limit) {
    return {
      ok: false as const,
      used,
      limit,
      error: `This ${user.plan} plan includes ${limit} AI actions this month. Upgrade to keep generating.`,
    };
  }
  return { ok: true as const, used, limit };
}

export async function recordUsage(input: {
  userId: string;
  projectId?: string | null;
  kind: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  costMicros: number;
}) {
  return prisma.usageEvent.create({
    data: {
      userId: input.userId,
      projectId: input.projectId ?? null,
      kind: input.kind,
      model: input.model,
      promptTokens: input.promptTokens,
      completionTokens: input.completionTokens,
      costMicros: input.costMicros,
    },
  });
}

export async function costSummary(userId: string) {
  const events = await prisma.usageEvent.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  const totalMicros = events.reduce((sum, event) => sum + event.costMicros, 0);
  const monthMicros = events
    .filter((event) => event.createdAt >= monthStart())
    .reduce((sum, event) => sum + event.costMicros, 0);
  return { events, totalMicros, monthMicros };
}
