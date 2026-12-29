import { describe, expect, it } from "vitest";
import { costMicros, formatUsdToCent } from "@/lib/cost";

const prices = { inputPricePerMillion: 0.3, outputPricePerMillion: 2.5 };

describe("cost calculator", () => {
  it("prices a million input tokens at 30 cents", () => {
    const micros = costMicros(
      { promptTokens: 1_000_000, completionTokens: 0 },
      prices,
    );
    expect(micros).toBe(300_000);
    expect(formatUsdToCent(micros)).toBe("0.30");
  });

  it("adds output tokens and rounds to the cent", () => {
    const micros = costMicros(
      { promptTokens: 2000, completionTokens: 4000 },
      prices,
    );
    // 2000/1e6*0.30 = 0.0006; 4000/1e6*2.50 = 0.01; total 0.0106 → $0.01
    expect(formatUsdToCent(micros)).toBe("0.01");
  });

  it("treats negative tokens as zero", () => {
    expect(
      costMicros({ promptTokens: -10, completionTokens: -4 }, prices),
    ).toBe(0);
  });
});
