export type TokenUsage = {
  promptTokens: number;
  completionTokens: number;
};

export type ModelPrices = {
  inputPricePerMillion: number;
  outputPricePerMillion: number;
};

export function costMicros(usage: TokenUsage, prices: ModelPrices) {
  const input =
    (Math.max(0, usage.promptTokens) / 1_000_000) * prices.inputPricePerMillion;
  const output =
    (Math.max(0, usage.completionTokens) / 1_000_000) *
    prices.outputPricePerMillion;
  return Math.round((input + output) * 1_000_000);
}

export function microsToUsd(micros: number) {
  return micros / 1_000_000;
}

export function formatUsdToCent(micros: number) {
  return (Math.round(micros / 10_000) / 100).toFixed(2);
}

export function formatUsdDisplay(micros: number) {
  const usd = micros / 1_000_000;
  if (usd > 0 && usd < 0.01) return usd.toFixed(4);
  return usd.toFixed(2);
}

export function estimateTokens(text: string) {
  return Math.max(1, Math.ceil(text.length / 4));
}
