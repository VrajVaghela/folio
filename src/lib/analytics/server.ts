import { PostHog } from "posthog-node";
import { prisma } from "@/lib/db";
import { posthogEnabled } from "@/lib/env";
import type {
  AnalyticsEventName,
  AnalyticsProperties,
} from "@/lib/analytics/events";

let client: PostHog | null = null;

function getClient() {
  if (!posthogEnabled()) return null;
  if (!client) {
    client = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return client;
}

export async function trackServer(
  distinctId: string,
  event: AnalyticsEventName,
  properties: AnalyticsProperties = {},
) {
  const payload = {
    ...properties,
    environment: process.env.NODE_ENV === "production" ? "prod" : "dev",
    mocked_analytics: !posthogEnabled(),
  };

  await prisma.analyticsEvent.create({
    data: {
      name: event,
      distinctId,
      properties: JSON.stringify(payload),
      simulated: Boolean(properties.simulated),
    },
  });

  const posthog = getClient();
  if (!posthog) return;
  posthog.capture({
    distinctId,
    event,
    properties: payload,
  });
  await posthog.flush();
}

export async function getFeatureFlag(
  distinctId: string,
  flag: string,
): Promise<string | boolean | undefined> {
  const posthog = getClient();
  if (!posthog) return undefined;
  return posthog.getFeatureFlag(flag, distinctId);
}

export async function getFeatureFlagPayload(
  distinctId: string,
  flag: string,
): Promise<unknown> {
  const posthog = getClient();
  if (!posthog) return undefined;
  return posthog.getFeatureFlagPayload(flag, distinctId);
}
