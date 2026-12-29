import { getTemplate } from "@/lib/templates";

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

const PALETTES = [
  { bg: "#e7eef1", ink: "#1c2b33", accent: "#9c3b24", sheet: "#f7fbfc" },
  { bg: "#f4efe6", ink: "#241c16", accent: "#6b3a2a", sheet: "#fffaf3" },
  { bg: "#d9e4ea", ink: "#163040", accent: "#0f5f62", sheet: "#f4f8fa" },
  { bg: "#ece7dc", ink: "#2b261c", accent: "#8a3d1f", sheet: "#fffaf0" },
];

function titleFromPrompt(prompt: string) {
  const cleaned = prompt.replace(/\s+/g, " ").trim();
  const first = cleaned.split(/[.!?]/)[0] || "Untitled folio";
  return first.replace(/^(a|an)\s+/i, "").slice(0, 72);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mockGenerateSite(options: {
  prompt: string;
  currentHtml?: string | null;
  templateId?: string | null;
}) {
  const template = getTemplate(options.templateId);
  if (template && !options.currentHtml) {
    return template.html.replace(
      "</body>",
      `<p style="padding:16px 24px;font:14px Georgia,serif">Rewritten for: ${escapeHtml(options.prompt)}</p></body>`,
    );
  }

  const seed = hashString(`${options.prompt}|${options.templateId ?? ""}|${options.currentHtml ? "edit" : "new"}`);
  const palette = PALETTES[seed % PALETTES.length];
  const title = titleFromPrompt(options.prompt);
  const followUp = Boolean(options.currentHtml);
  const hours = ["Thursday–Sunday, 8–2", "Tuesday–Friday, 9–4", "By appointment after the tide turns"][seed % 3];
  const place = ["Leeds Kirkgate", "Port Townsend waterfront", "Anacortes dock", "Mouraria, Lisbon"][seed % 4];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin: 0; background: ${palette.bg}; color: ${palette.ink}; font-family: Georgia, "Times New Roman", serif; }
    header, main, footer { max-width: 920px; margin: 0 auto; padding: 36px 24px; }
    h1 { font-size: clamp(42px, 8vw, 76px); line-height: 0.9; margin: 0 0 16px; letter-spacing: -0.03em; }
    h2 { font-size: 22px; margin: 0 0 8px; }
    p { line-height: 1.55; max-width: 62ch; }
    .place { color: ${palette.accent}; margin: 0 0 12px; }
    .sheet { background: ${palette.sheet}; border: 1px solid ${palette.ink}; padding: 24px; }
    .row { display: grid; grid-template-columns: 1.35fr 0.65fr; gap: 24px; }
    a { color: ${palette.accent}; }
    ul { padding-left: 18px; }
    @media (max-width: 700px) { .row { grid-template-columns: 1fr; } h1 { font-size: 42px; } }
  </style>
</head>
<body>
  <header>
    <p class="place">${escapeHtml(place)}${followUp ? " · revised proof" : ""}</p>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(options.prompt)}</p>
  </header>
  <main class="row">
    <section class="sheet">
      <h2>On the bench this week</h2>
      <ul>
        <li>Open studio ${escapeHtml(hours)}.</li>
        <li>Work is made to order; lead time is three weeks.</li>
        <li>Visitors are asked to write ahead rather than drop in on bake days.</li>
      </ul>
      <p>${followUp ? `Latest instruction: ${escapeHtml(options.prompt)}` : "This proof was set by Folio’s local generator because no model key is configured."}</p>
    </section>
    <aside class="sheet">
      <h2>Find the desk</h2>
      <p>${escapeHtml(place)}</p>
      <p><a href="#contact">Write the studio</a></p>
    </aside>
  </main>
  <footer id="contact">Set with Folio · ${escapeHtml(place)}</footer>
</body>
</html>`;
}
