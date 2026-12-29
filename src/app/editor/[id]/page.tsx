import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { EditorApp } from "@/components/editor-app";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getVisibleProject } from "@/lib/projects";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const { id } = await params;
  const project = await getVisibleProject(user, id);
  if (!project) notFound();
  return (
    <div>
      <SiteHeader />
      <Suspense fallback={<p className="p-8 text-plate">Loading the chase…</p>}>
        <EditorApp
          plan={user.plan}
          project={{
            id: project.id,
            title: project.title,
            prompt: project.prompt,
            html: project.html,
            slug: project.slug,
            published: project.published,
          }}
        />
      </Suspense>
    </div>
  );
}
