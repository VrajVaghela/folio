import Link from "next/link";
import { PricingTable } from "@clerk/nextjs";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/current-user";
import { clerkEnabled } from "@/lib/env";
import { PricingActions } from "@/components/pricing-actions";

export default async function PricingPage() {
  const user = await getCurrentUser();
  const clerk = clerkEnabled();
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-12 md:px-8">
        <h1 className="font-display text-5xl">Plans</h1>
        <p className="mt-3 max-w-[60ch] text-plate">
          Free is enough to set a first page. Pro is for a studio that publishes every week.
        </p>
        {clerk ? (
          <div className="mt-10">
            <PricingTable />
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <section className="border border-ink p-6">
              <h2 className="font-display text-3xl">Free</h2>
              <p className="mt-2 text-4xl">$0</p>
              <ul className="mt-4 space-y-2 text-plate">
                <li>10 AI actions each month</li>
                <li>Save, version, and publish</li>
                <li>Folio mark on the public page</li>
              </ul>
            </section>
            <section className="border border-stamp bg-sheet p-6">
              <h2 className="font-display text-3xl">Pro</h2>
              <p className="mt-2 text-4xl">$9 / month</p>
              <ul className="mt-4 space-y-2 text-plate">
                <li>200 AI actions each month</li>
                <li>No Folio mark</li>
                <li>Cost ledger to the cent</li>
              </ul>
              <div className="mt-6">
                {user ? (
                  <PricingActions clerk={clerk} plan={user.plan} />
                ) : (
                  <Button asChild variant="stamp">
                    <Link href="/sign-up">Create an account</Link>
                  </Button>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
