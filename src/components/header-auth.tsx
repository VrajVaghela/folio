"use client";

import { UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export function HeaderAuth({
  clerk,
  signedIn,
}: {
  clerk: boolean;
  signedIn: boolean;
  name?: string;
}) {
  if (!signedIn) return null;
  if (clerk) return <UserButton />;
  return (
    <form action="/api/auth/demo" method="post">
      <input type="hidden" name="action" value="signout" />
      <Button type="submit" variant="outline">
        Sign out
      </Button>
    </form>
  );
}
