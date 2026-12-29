import { prisma } from "@/lib/db";
import type { AppUser } from "@/lib/auth/current-user";
import { uniqueSlug } from "@/lib/slug";

export async function listVisibleProjects(user: AppUser) {
  return prisma.project.findMany({
    where: user.activeOrgId
      ? {
          OR: [
            { organizationId: user.activeOrgId },
            { ownerId: user.id, organizationId: null },
          ],
        }
      : { ownerId: user.id, organizationId: null },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getVisibleProject(user: AppUser, projectId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return null;
  if (project.organizationId) {
    if (user.activeOrgId !== project.organizationId) {
      const membership = await prisma.membership.findUnique({
        where: {
          userId_organizationId: {
            userId: user.id,
            organizationId: project.organizationId,
          },
        },
      });
      if (!membership) return null;
    }
    return project;
  }
  return project.ownerId === user.id ? project : null;
}

export function canPublish(user: AppUser, project: { ownerId: string; organizationId: string | null }) {
  if (!project.organizationId) return project.ownerId === user.id;
  return user.orgRole === "admin" || project.ownerId === user.id;
}

export async function allocateSlug(title: string, projectId?: string) {
  const existing = await prisma.project.findMany({
    where: { slug: { not: null } },
    select: { id: true, slug: true },
  });
  const taken = new Set(
    existing
      .filter((row) => row.slug && row.id !== projectId)
      .map((row) => row.slug as string),
  );
  return uniqueSlug(title, taken);
}
