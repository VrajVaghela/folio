import Link from "next/link";
import { clerkEnabled } from "@/lib/env";
import { getCurrentUser } from "@/lib/auth/current-user";
import { Button } from "@/components/ui/button";
import { HeaderAuth } from "@/components/header-auth";

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="border-b border-rule bg-paper/90">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
        <Link href="/" className="font-display text-2xl tracking-tight">
          Folio
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm text-plate">
          <Link href="/templates" className="hover:text-ink">
            Templates
          </Link>
          <Link href="/pricing" className="hover:text-ink">
            Pricing
          </Link>
          {user ? (
            <>
              <Link href="/dashboard" className="hover:text-ink">
                Dashboard
              </Link>
              <HeaderAuth clerk={clerkEnabled()} signedIn name={user.name} />
            </>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href="/sign-in">Sign in</Link>
              </Button>
              <Button asChild variant="stamp">
                <Link href="/sign-up">Start a page</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
