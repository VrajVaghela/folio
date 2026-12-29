import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { EditorApp } from "@/components/editor-app";
import { getCurrentUser } from "@/lib/auth/current-user";

export default async function NewEditorPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/editor");
  return (
    <div>
      <SiteHeader />
      <Suspense fallback={<p className="p-8 text-plate">Loading the chase…</p>}>
        <EditorApp plan={user.plan} />
      </Suspense>
    </div>
  );
}
