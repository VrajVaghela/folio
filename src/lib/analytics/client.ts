"use client";

import posthog from "posthog-js";
import type {
  AnalyticsEventName,
  AnalyticsProperties,
} from "@/lib/analytics/events";

export function trackClient(
  event: AnalyticsEventName,
  properties: AnalyticsProperties = {},
) {
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
  posthog.capture(event, properties);
}

export function identifyClient(userId: string, traits?: AnalyticsProperties) {
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
  posthog.identify(userId, traits);
}
