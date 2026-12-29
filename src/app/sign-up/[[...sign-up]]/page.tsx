import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import { SiteHeader } from "@/components/site-header";
import { DemoAuthForm } from "@/components/demo-auth-form";
import { clerkEnabled } from "@/lib/env";

export default function SignUpPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-display text-4xl">Create an account</h1>
        <div className="mt-6">
          {clerkEnabled() ? (
            <SignUp />
          ) : (
            <Suspense fallback={<p className="text-plate">Loading sign-up…</p>}>
              <DemoAuthForm mode="sign-up" />
            </Suspense>
          )}
        </div>
      </main>
    </div>
  );
}
