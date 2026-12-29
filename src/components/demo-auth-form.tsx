"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DemoAuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("editor@folio.local");
  const [name, setName] = useState("Demo Editor");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode, email, name }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not sign in.");
      const prompt = params.get("prompt");
      const template = params.get("template");
      const next = params.get("next");
      if (prompt || template) {
        const query = new URLSearchParams();
        if (prompt) query.set("prompt", prompt);
        if (template) query.set("template", template);
        router.push(`/editor?${query}`);
      } else {
        router.push(next || "/dashboard");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="sheet space-y-4 p-6">
      <p className="text-sm text-plate">
        Clerk keys are not configured, so Folio is using a local demo account. Add Clerk keys to switch to real sign-in.
      </p>
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {error ? <p className="text-sm text-stamp">{error}</p> : null}
      <Button type="submit" variant="stamp" disabled={busy}>
        {mode === "sign-up" ? "Create demo account" : "Enter the pressroom"}
      </Button>
    </form>
  );
}
