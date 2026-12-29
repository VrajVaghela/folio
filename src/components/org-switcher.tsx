"use client";

import { OrganizationSwitcher } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export function OrgSwitcher({
  clerk,
  activeOrgId,
  orgs,
}: {
  clerk: boolean;
  activeOrgId: string | null;
  orgs: { id: string; name: string }[];
}) {
  if (clerk) {
    return <OrganizationSwitcher hidePersonal={false} />;
  }

  async function choose(orgId: string | null) {
    await fetch("/api/orgs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orgId }),
    });
    window.location.reload();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={activeOrgId ? "outline" : "default"}
        onClick={() => choose(null)}
      >
        Personal
      </Button>
      {orgs.map((org) => (
        <Button
          key={org.id}
          variant={activeOrgId === org.id ? "default" : "outline"}
          onClick={() => choose(org.id)}
        >
          {org.name}
        </Button>
      ))}
    </div>
  );
}
