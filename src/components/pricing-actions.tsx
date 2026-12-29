"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function PricingActions({
  clerk,
  plan,
}: {
  clerk: boolean;
  plan: "free" | "pro";
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (plan === "pro") {
    return <p className="text-sm text-plate">You are on Pro.</p>;
  }

  async function upgrade() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/billing/upgrade", { method: "POST" });
      const data = (await response.json()) as { error?: string; checkoutUrl?: string };
      if (!response.ok) throw new Error(data.error || "Upgrade failed.");
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setMessage("Pro is active on this demo account.");
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upgrade failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Button variant="stamp" onClick={upgrade} disabled={busy}>
        {clerk ? "Upgrade with Clerk" : "Upgrade this demo account"}
      </Button>
      {message ? <p className="mt-2 text-sm text-plate">{message}</p> : null}
    </div>
  );
}
