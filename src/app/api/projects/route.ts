import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";
import { listVisibleProjects } from "@/lib/projects";
import { sanitizeSiteHtml } from "@/lib/safety/sanitize";
import { trackServer } from "@/lib/analytics/server";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const projects = await listVisibleProjects(user);
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json()) as {
    title?: string;
    prompt?: string;
    html?: string;
    templateId?: string;
  };
  if (!body.html) {
    return NextResponse.json({ error: "Nothing to save yet." }, { status: 400 });
  }
  const html = sanitizeSiteHtml(body.html);
  const project = await prisma.project.create({
    data: {
      title: body.title?.trim() || "Untitled folio",
      prompt: body.prompt || "",
      html,
      templateId: body.templateId,
      ownerId: user.id,
      organizationId: user.activeOrgId,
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
  await trackServer(user.id, ANALYTICS_EVENTS.save, {
    projectId: project.id,
    team: Boolean(user.activeOrgId),
  });
  return NextResponse.json({ project });
}
