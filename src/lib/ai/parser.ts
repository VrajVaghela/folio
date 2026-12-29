export type ParseResult =
  | { ok: true; html: string; source: "fence" | "document" | "json" | "fragment" }
  | { ok: false; error: string };

const FENCE_RE = /```(?:html|HTML|xml)?\s*([\s\S]*?)```/g;

function decodeEntities(value: string) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function looksLikeHtml(value: string) {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

function extractDocument(value: string) {
  const doctype = value.search(/<!DOCTYPE html>/i);
  const htmlTag = value.search(/<html[\s>]/i);
  const start = doctype >= 0 ? doctype : htmlTag;
  if (start < 0) return null;
  const end = value.toLowerCase().lastIndexOf("</html>");
  if (end >= 0) return value.slice(start, end + 7).trim();
  return value.slice(start).trim();
}

function wrapFragment(fragment: string) {
  const body = fragment.trim();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Folio site</title>
</head>
<body>
${body}
</body>
</html>`;
}

function tryJson(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return null;
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (parsed && typeof parsed === "object") {
      const record = parsed as Record<string, unknown>;
      for (const key of ["html", "document", "content", "page"]) {
        if (typeof record[key] === "string" && looksLikeHtml(record[key])) {
          return record[key];
        }
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function parseModelHtml(raw: string | null | undefined): ParseResult {
  if (!raw || !raw.trim()) {
    return { ok: false, error: "The model returned an empty response." };
  }

  const text = decodeEntities(raw).trim();
  const jsonHtml = tryJson(text);
  if (jsonHtml) {
    const document = extractDocument(jsonHtml) ?? wrapFragment(jsonHtml);
    return { ok: true, html: document, source: "json" };
  }

  const fences = [...text.matchAll(FENCE_RE)].map((match) => match[1].trim());
  const htmlFence = fences.find((block) => looksLikeHtml(block));
  if (htmlFence) {
    const document = extractDocument(htmlFence) ?? wrapFragment(htmlFence);
    return { ok: true, html: document, source: "fence" };
  }

  const document = extractDocument(text);
  if (document) {
    return { ok: true, html: document, source: "document" };
  }

  if (looksLikeHtml(text)) {
    return { ok: true, html: wrapFragment(text), source: "fragment" };
  }

  return {
    ok: false,
    error: "Could not find HTML in the model output. Try generating again.",
  };
}
