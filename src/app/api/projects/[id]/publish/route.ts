import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";
import { allocateSlug, canPublish, getVisibleProject } from "@/lib/projects";
import { trackServer } from "@/lib/analytics/server";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await context.params;
  const project = await getVisibleProject(user, id);
  if (!project) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (!canPublish(user, project)) {
    return NextResponse.json(
      { error: "Only a team admin can publish this page." },
      { status: 403 },
    );
  }
  const slug = project.slug || (await allocateSlug(project.title, project.id));
  const updated = await prisma.project.update({
    where: { id },
    data: {
      slug,
      published: true,
      publishedHtml: project.html,
    },
  });
  await trackServer(user.id, ANALYTICS_EVENTS.publish, {
    projectId: id,
    slug,
    team: Boolean(project.organizationId),
  });
  return NextResponse.json({ project: updated, slug });
}
