import { cookies } from "next/headers";
import { PLAN_LIMITS, type PlanId } from "@/lib/env";
import { getFeatureFlag, getFeatureFlagPayload } from "@/lib/analytics/server";

export const HERO_COOKIE = "folio_hero_variant";

export async function getFreeAllowance(distinctId: string) {
  try {
    const payload = await getFeatureFlagPayload(distinctId, "free-ai-allowance");
    const numeric =
      typeof payload === "number"
        ? payload
        : typeof payload === "string"
          ? Number(payload)
          : NaN;
    if (Number.isFinite(numeric) && numeric > 0) return numeric;
  } catch {
    // Fall through to the default.
  }
  return PLAN_LIMITS.free;
}

export async function getPlanLimit(plan: PlanId, distinctId: string) {
  if (plan === "pro") return PLAN_LIMITS.pro;
  return getFreeAllowance(distinctId);
}

export async function resolveHeroVariant(distinctId: string) {
  const jar = await cookies();
  const existing = jar.get(HERO_COOKIE)?.value;
  if (existing === "control" || existing === "workshop") return existing;

  try {
    const flag = await getFeatureFlag(distinctId, "landing-hero");
    if (flag === "workshop" || flag === "control") return flag;
  } catch {
    // Local assignment below.
  }

  const hash = [...distinctId].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return hash % 2 === 0 ? "control" : "workshop";
}
