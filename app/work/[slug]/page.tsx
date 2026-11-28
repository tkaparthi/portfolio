import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  PROJECTS,
  getAdjacentProjects,
  getProjectBySlug,
} from "@/data/projects";
import { ProjectDetailView } from "@/components/ProjectDetailView";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: "RECORD NOT FOUND" };
  }
  return {
    title: `${project.index} ${project.title.toUpperCase()}`,
    description: project.summary,
  };
}

async function ProjectRecordContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }
  const { prev, next } = getAdjacentProjects(slug);

  return (
    <ProjectDetailView
      project={project}
      prevProject={prev}
      nextProject={next}
    />
  );
}

export default function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center p-6 text-[11px] tracking-[0.14em] text-muted uppercase">
          LOADING RECORD...
        </div>
      }
    >
      <ProjectRecordContent params={params} />
    </Suspense>
  );
}
