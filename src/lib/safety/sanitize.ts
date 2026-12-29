import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "html",
  "head",
  "body",
  "meta",
  "title",
  "link",
  "style",
  "header",
  "nav",
  "main",
  "section",
  "article",
  "aside",
  "footer",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "blockquote",
  "pre",
  "code",
  "ul",
  "ol",
  "li",
  "dl",
  "dt",
  "dd",
  "figure",
  "figcaption",
  "div",
  "span",
  "a",
  "strong",
  "em",
  "b",
  "i",
  "u",
  "small",
  "br",
  "hr",
  "img",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "caption",
];

const SAFE_URL = /^(https?:|mailto:|tel:|#|\/)/i;

export function sanitizeSiteHtml(dirty: string) {
  const cleaned = sanitizeHtml(dirty, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      "*": ["class", "id", "style", "role", "aria-label", "aria-hidden", "title"],
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "width", "height"],
      meta: ["charset", "name", "content"],
      link: ["rel", "href"],
      html: ["lang"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowVulnerableTags: true,
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href || "";
        const safeHref = SAFE_URL.test(href) || href.startsWith("#") ? href : "#";
        return {
          tagName,
          attribs: {
            ...attribs,
            href: safeHref,
            rel: "noopener noreferrer",
          },
        };
      },
      img: (tagName, attribs) => {
        const src = attribs.src || "";
        const safeSrc =
          src.startsWith("https://") || src.startsWith("http://") || src.startsWith("/")
            ? src
            : "";
        return { tagName, attribs: { ...attribs, src: safeSrc } };
      },
      link: (tagName, attribs) => {
        const href = attribs.href || "";
        const allowed =
          href.startsWith("https://fonts.googleapis.com/") ||
          href.startsWith("https://fonts.gstatic.com/");
        return {
          tagName,
          attribs: allowed ? attribs : { rel: "stylesheet", href: "" },
        };
      },
    },
    exclusiveFilter(frame) {
      if (frame.tag === "meta" && frame.attribs["http-equiv"]) return true;
      if (frame.tag === "link" && !frame.attribs.href) return true;
      return false;
    },
  });

  const withoutHandlers = cleaned
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/data:text\/html/gi, "");

  if (!/<html[\s>]/i.test(withoutHandlers)) {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" /><title>Folio site</title></head><body>${withoutHandlers}</body></html>`;
  }

  return withoutHandlers;
}

export function htmlLooksSafe(html: string) {
  const lowered = html.toLowerCase();
  return !(
    lowered.includes("<script") ||
    lowered.includes("javascript:") ||
    /\son[a-z]+\s*=/.test(lowered) ||
    lowered.includes("<iframe") ||
    lowered.includes("<object") ||
    lowered.includes("<embed") ||
    lowered.includes("<form")
  );
}
