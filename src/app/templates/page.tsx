import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { TEMPLATES } from "@/lib/templates";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/current-user";

export default async function TemplatesPage() {
  const user = await getCurrentUser();
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-12 md:px-8">
        <h1 className="font-display text-5xl">Templates</h1>
        <p className="mt-3 max-w-[62ch] text-plate">
          Each plate is a complete one-page site. Open one in the editor and Folio will rewrite it for your brief.
        </p>
        <div className="mt-10 space-y-10">
          {TEMPLATES.map((template) => (
            <article key={template.id} id={template.id} className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
              <div>
                <h2 className="font-display text-3xl">{template.name}</h2>
                <p className="mt-2 text-plate">{template.summary}</p>
                <div className="mt-4">
                  <Button asChild variant="stamp">
                    <Link
                      href={
                        user
                          ? `/editor?template=${template.id}`
                          : `/sign-up?template=${template.id}`
                      }
                    >
                      Use this plate
                    </Link>
                  </Button>
                </div>
              </div>
              <iframe
                title={`${template.name} preview`}
                sandbox=""
                srcDoc={template.html}
                className="h-72 w-full border border-ink bg-sheet"
              />
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
