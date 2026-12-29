import Link from "next/link";
import { cookies } from "next/headers";
import { SiteHeader } from "@/components/site-header";
import { LandingPrompt } from "@/components/landing-prompt";
import { getCurrentUser } from "@/lib/auth/current-user";
import { TEMPLATES } from "@/lib/templates";
import { resolveHeroVariant, HERO_COOKIE } from "@/lib/flags";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const user = await getCurrentUser();
  const jar = await cookies();
  const distinct = user?.id || jar.get("folio_anon")?.value || "anon-landing";
  const variant = await resolveHeroVariant(distinct);

  const headline =
    variant === "workshop"
      ? "Watch the page set while you describe it."
      : "Set a page. Print it live.";
  const lede =
    variant === "workshop"
      ? "Folio is a press for one-page sites. You write the brief, the proof appears in the chase, and you publish when the ink is dry."
      : "Folio turns a few sentences into a finished one-page website. Edit it with another sentence, save the versions, and publish to a public URL.";

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-12 px-4 py-12 md:grid-cols-[1.1fr_0.9fr] md:px-8 md:py-16">
        <section className="motion-set-line">
          <h1 className="font-display text-5xl leading-[0.92] tracking-tight md:text-7xl">
            {headline}
          </h1>
          <p className="mt-6 max-w-[62ch] text-lg text-plate">{lede}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href="/templates">Browse templates</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/pricing">See plans</Link>
            </Button>
          </div>
        </section>
        <LandingPrompt signedIn={Boolean(user)} />
      </main>

      <section className="border-y border-rule bg-sheet">
        <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
          <h2 className="font-display text-3xl">Start from a plate</h2>
          <p className="mt-2 max-w-[60ch] text-plate">
            Six set designs. Pick one, then tell Folio whose page it is.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {TEMPLATES.map((template, index) => (
              <Link
                key={template.id}
                href={`/templates#${template.id}`}
                className={`block border border-rule p-5 ${index === 0 ? "md:col-span-2 bg-paper" : "bg-sheet"}`}
              >
                <p className="font-display text-2xl">{template.name}</p>
                <p className="mt-2 text-sm text-plate">{template.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2 md:px-8">
        <div>
          <h2 className="font-display text-3xl">Free</h2>
          <p className="mt-2 text-plate">Ten AI actions a month. Publish with a Folio mark.</p>
        </div>
        <div>
          <h2 className="font-display text-3xl">Pro · $9</h2>
          <p className="mt-2 text-plate">
            Two hundred actions, no mark, and the cost ledger to the cent.
          </p>
        </div>
      </section>
      <HeroCookie variant={variant} />
    </div>
  );
}

function HeroCookie({ variant }: { variant: string }) {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `document.cookie=${JSON.stringify(`${HERO_COOKIE}=${variant}; path=/; max-age=31536000`)};`,
      }}
    />
  );
}
