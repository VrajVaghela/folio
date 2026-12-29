import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";

export default async function PublishedPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project?.published || !project.publishedHtml) notFound();

  const owner = await prisma.user.findUnique({ where: { id: project.ownerId } });
  const showMark = owner?.plan !== "pro";
  const html = showMark
    ? project.publishedHtml.replace(
        /<\/body>/i,
        `<div style="padding:16px;text-align:center;font:14px sans-serif;color:#3d5a6c">Set with Folio</div></body>`,
      )
    : project.publishedHtml;

  return (
    <iframe
      title={project.title}
      sandbox=""
      srcDoc={html}
      className="h-screen w-full border-0 bg-white"
    />
  );
}
