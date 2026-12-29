import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";
import { SiteHeader } from "@/components/site-header";
import { DemoAuthForm } from "@/components/demo-auth-form";
import { clerkEnabled } from "@/lib/env";

export default function SignInPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-display text-4xl">Sign in</h1>
        <div className="mt-6">
          {clerkEnabled() ? (
            <SignIn />
          ) : (
            <Suspense fallback={<p className="text-plate">Loading sign-in…</p>}>
              <DemoAuthForm mode="sign-in" />
            </Suspense>
          )}
        </div>
      </main>
    </div>
  );
}
