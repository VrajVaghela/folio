import { describe, expect, it } from "vitest";
import { parseModelHtml } from "@/lib/ai/parser";

describe("parseModelHtml", () => {
  it("extracts HTML from a fenced block", () => {
    const result = parseModelHtml(
      "Sure.\n```html\n<!DOCTYPE html><html><body><h1>Kiln</h1></body></html>\n```\n",
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.source).toBe("fence");
      expect(result.html).toContain("<h1>Kiln</h1>");
    }
  });

  it("reads a raw document with surrounding prose", () => {
    const result = parseModelHtml(
      "Here you go:\n<!DOCTYPE html><html lang='en'><body>Harbor</body></html>\nThanks",
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.html.startsWith("<!DOCTYPE html>")).toBe(true);
      expect(result.html).toContain("Harbor");
    }
  });

  it("accepts JSON wrappers", () => {
    const result = parseModelHtml(
      JSON.stringify({ html: "<html><body><p>Brief</p></body></html>" }),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.source).toBe("json");
      expect(result.html).toContain("Brief");
    }
  });

  it("wraps a fragment", () => {
    const result = parseModelHtml("<main><h1>Ferry</h1></main>");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.source).toBe("fragment");
      expect(result.html).toContain("<html");
      expect(result.html).toContain("Ferry");
    }
  });

  it("fails on empty or non-HTML output", () => {
    expect(parseModelHtml("").ok).toBe(false);
    expect(parseModelHtml("I cannot help with that.").ok).toBe(false);
  });
});
