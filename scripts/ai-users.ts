/**
 * Simulated Folio users. Walks the funnel over HTTP so analytics events
 * land even when Playwright browsers are unavailable.
 *
 *   pnpm ai-users
 *
 * Requires the app to be running. Uses demo auth when Clerk keys are absent.
 */

const base = process.env.AI_USERS_BASE_URL || "http://localhost:3000";
const count = Number(process.env.AI_USERS_COUNT || "5");

type Persona = {
  name: string;
  email: string;
  prompt: string;
  publish: boolean;
  upgrade: boolean;
};

const PERSONAS: Persona[] = [
  {
    name: "Mara Ellison",
    email: "mara.ellison@folio.sim",
    prompt: "A one-page site for a neighborhood bakery in Leeds that mills rye on Tuesdays.",
    publish: true,
    upgrade: false,
  },
  {
    name: "Jonah Pike",
    email: "jonah.pike@folio.sim",
    prompt: "Portfolio for a bike mechanic who only works on steel frames.",
    publish: true,
    upgrade: true,
  },
  {
    name: "Sable Cho",
    email: "sable.cho@folio.sim",
    prompt: "Landing page for a night ferry between two river towns.",
    publish: false,
    upgrade: false,
  },
  {
    name: "Ibrahim Cole",
    email: "ibrahim.cole@folio.sim",
    prompt: "A type foundry specimen page for a face cut for legal briefs.",
    publish: true,
    upgrade: false,
  },
  {
    name: "Leah Voss",
    email: "leah.voss@folio.sim",
    prompt: "A municipal arborist newsletter about street trees and winter salt.",
    publish: true,
    upgrade: true,
  },
];

function cookieHeader(jar: Map<string, string>) {
  return [...jar.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
}

function storeCookies(jar: Map<string, string>, response: Response) {
  const raw = response.headers.getSetCookie?.() ?? [];
  for (const entry of raw) {
    const pair = entry.split(";")[0];
    const eq = pair.indexOf("=");
    if (eq > 0) jar.set(pair.slice(0, eq), pair.slice(eq + 1));
  }
}

async function request(
  jar: Map<string, string>,
  path: string,
  init: RequestInit = {},
) {
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      ...(init.headers || {}),
      cookie: cookieHeader(jar),
    },
    redirect: "manual",
  });
  storeCookies(jar, response);
  return response;
}

async function runPersona(persona: Persona, index: number) {
  const jar = new Map<string, string>();
  jar.set("folio_simulated", "1");
  console.log(`\n[${index + 1}] ${persona.name}`);

  await request(jar, `/?swarm=${encodeURIComponent(persona.name)}`);

  const signup = await request(jar, "/api/auth/demo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "sign-up",
      email: persona.email,
      name: persona.name,
    }),
  });
  if (!signup.ok) {
    const text = await signup.text();
    throw new Error(`signup failed: ${signup.status} ${text}`);
  }
  console.log("  signed up");

  const generated = await request(jar, "/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: persona.prompt }),
  });
  const genBody = (await generated.json()) as { html?: string; error?: string };
  if (!generated.ok || !genBody.html) {
    throw new Error(`generate failed: ${genBody.error || generated.status}`);
  }
  console.log("  generated");

  const saved = await request(jar, "/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: persona.name,
      prompt: persona.prompt,
      html: genBody.html,
    }),
  });
  const saveBody = (await saved.json()) as { project?: { id: string }; error?: string };
  if (!saved.ok || !saveBody.project) {
    throw new Error(`save failed: ${saveBody.error || saved.status}`);
  }
  console.log("  saved", saveBody.project.id);

  if (persona.publish) {
    const published = await request(
      jar,
      `/api/projects/${saveBody.project.id}/publish`,
      { method: "POST" },
    );
    const pubBody = (await published.json()) as { slug?: string; error?: string };
    if (!published.ok) throw new Error(`publish failed: ${pubBody.error}`);
    console.log("  published", `/p/${pubBody.slug}`);
  } else {
    console.log("  left as draft");
  }

  if (persona.upgrade) {
    const upgraded = await request(jar, "/api/billing/upgrade", { method: "POST" });
    console.log("  upgrade", upgraded.status);
  }
}

async function main() {
  const health = await fetch(base).catch(() => null);
  if (!health) {
    throw new Error(`Folio is not reachable at ${base}. Start pnpm dev first.`);
  }
  const selected = PERSONAS.slice(0, Math.max(1, count));
  for (const [index, persona] of selected.entries()) {
    await runPersona(persona, index);
  }
  console.log(`\nFinished ${selected.length} simulated users.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
