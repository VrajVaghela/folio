export const ANALYTICS_EVENTS = {
  signup: "signup",
  generate: "generate",
  save: "save",
  publish: "publish",
  upgrade: "upgrade",
  survey: "survey_answered",
  paywall: "paywall_shown",
} as const;

export type AnalyticsEventName =
  (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

export type AnalyticsProperties = Record<
  string,
  string | number | boolean | null | undefined
>;
