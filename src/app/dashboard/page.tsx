import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { OrgSwitcher } from "@/components/org-switcher";
import { getCurrentUser } from "@/lib/auth/current-user";
import { listVisibleProjects } from "@/lib/projects";
import { costSummary, getMonthlyUsage } from "@/lib/usage";
import { getPlanLimit } from "@/lib/flags";
import { formatUsdDisplay } from "@/lib/cost";
import { clerkEnabled } from "@/lib/env";
import { prisma } from "@/lib/db";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/dashboard");

  const [projects, usage, costs, limit, orgs] = await Promise.all([
    listVisibleProjects(user),
    getMonthlyUsage(user.id),
    costSummary(user.id),
    getPlanLimit(user.plan, user.id),
    prisma.membership.findMany({
      where: { userId: user.id },
      include: { organization: true },
    }),
  ]);

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-5xl">Dashboard</h1>
            <p className="mt-2 text-plate">
              {user.name} · {user.plan} plan · {usage}/{limit} AI actions this month
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <OrgSwitcher
              clerk={clerkEnabled()}
              activeOrgId={user.activeOrgId}
              orgs={orgs.map((row) => ({
                id: row.organization.id,
                name: row.organization.name,
              }))}
            />
            <Button asChild variant="stamp">
              <Link href="/editor">New page</Link>
            </Button>
          </div>
        </div>

        <section className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="sheet p-5">
            <p className="text-sm text-plate">AI cost this month</p>
            <p className="font-display text-4xl">${formatUsdDisplay(costs.monthMicros)}</p>
          </div>
          <div className="sheet p-5">
            <p className="text-sm text-plate">AI cost all time</p>
            <p className="font-display text-4xl">${formatUsdDisplay(costs.totalMicros)}</p>
          </div>
          <div className="sheet p-5">
            <p className="text-sm text-plate">Published pages</p>
            <p className="font-display text-4xl">
              {projects.filter((project) => project.published).length}
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-3xl">Projects</h2>
          {projects.length === 0 ? (
            <p className="mt-4 text-plate">
              No pages yet. Start from a prompt or a template.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink">
                    <th className="py-2">Title</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project.id} className="border-b border-rule">
                      <td className="py-3">{project.title}</td>
                      <td>{project.published ? `Live /p/${project.slug}` : "Draft"}</td>
                      <td>{project.updatedAt.toISOString().slice(0, 10)}</td>
                      <td className="text-right">
                        <Link href={`/editor/${project.id}`} className="text-stamp">
                          Open
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-10">
          <h2 className="font-display text-3xl">Cost ledger</h2>
          {costs.events.length === 0 ? (
            <p className="mt-4 text-plate">No AI usage recorded yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink">
                    <th className="py-2">When</th>
                    <th>Kind</th>
                    <th>Model</th>
                    <th>Tokens</th>
                    <th>Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {costs.events.slice(0, 20).map((event) => (
                    <tr key={event.id} className="border-b border-rule">
                      <td className="py-2">{event.createdAt.toISOString().slice(0, 16).replace("T", " ")}</td>
                      <td>{event.kind}</td>
                      <td>{event.model}</td>
                      <td>
                        {event.promptTokens} in / {event.completionTokens} out
                      </td>
                      <td>${formatUsdDisplay(event.costMicros)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
