export function clerkEnabled() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
  );
}

export function posthogEnabled() {
  return Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);
}

export function llmEnabled() {
  return Boolean(process.env.LLM_API_KEY);
}

export function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

export function llmConfig() {
  return {
    apiKey: process.env.LLM_API_KEY || "",
    baseURL:
      process.env.LLM_BASE_URL ||
      "https://generativelanguage.googleapis.com/v1beta/openai/",
    model: process.env.LLM_MODEL || "gemini-2.5-flash",
    inputPricePerMillion: Number(
      process.env.LLM_INPUT_PRICE_PER_MILLION || "0.30",
    ),
    outputPricePerMillion: Number(
      process.env.LLM_OUTPUT_PRICE_PER_MILLION || "2.50",
    ),
  };
}

export function sessionSecret() {
  return process.env.FOLIO_SESSION_SECRET || "dev-only-change-me";
}

export const PLAN_LIMITS = {
  free: 10,
  pro: 200,
} as const;

export type PlanId = keyof typeof PLAN_LIMITS;
