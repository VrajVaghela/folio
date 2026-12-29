import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";
import { getVisibleProject } from "@/lib/projects";
import { sanitizeSiteHtml } from "@/lib/safety/sanitize";
import { trackServer } from "@/lib/analytics/server";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await context.params;
  const project = await getVisibleProject(user, id);
  if (!project) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ project });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await context.params;
  const existing = await getVisibleProject(user, id);
  if (!existing) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const body = (await request.json()) as {
    title?: string;
    prompt?: string;
    html?: string;
  };
  const html = body.html ? sanitizeSiteHtml(body.html) : existing.html;
  const project = await prisma.project.update({
    where: { id },
    data: {
      title: body.title?.trim() || existing.title,
      prompt: body.prompt ?? existing.prompt,
      html,
    },
  });
  await prisma.projectVersion.create({
    data: {
      projectId: project.id,
      html,
      prompt: project.prompt,
      createdBy: user.id,
    },
  });
  await trackServer(user.id, ANALYTICS_EVENTS.save, { projectId: project.id });
  return NextResponse.json({ project });
}
