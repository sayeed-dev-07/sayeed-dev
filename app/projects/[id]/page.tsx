import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProjectDetailView from "@/components/ProjectDetailView";
import projectsData, {
  getNextProject,
  getProjectById,
} from "@/public/data/projectData";

export function generateStaticParams() {
  return projectsData.map((project) => ({
    id: project.id,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[id]">): Promise<Metadata> {
  const { id } = await params;
  const project = getProjectById(id);

  if (!project) {
    return { title: "Project Not Found" };
  }

  const description = `${project.name}: ${project.type} built with ${project.tech.slice(0, 5).join(", ")}.`;

  return {
    title: project.name,
    description,
    alternates: {
      canonical: `/projects/${project.id}`,
    },
    openGraph: {
      type: "article",
      title: `${project.name} — Sayeed Shorif`,
      description,
      url: `/projects/${project.id}`,
      images: [
        {
          url: project.img,
          alt: `${project.name} project preview`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} — Sayeed Shorif`,
      description,
      images: [project.img],
    },
  };
}

function ProjectDetailFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading project notes"
      className="relative min-h-dvh w-full bg-spring text-ink"
    >
      <div className="detail-hero-band fixed inset-x-0 top-0 z-0 w-full bg-ink/90" />
      <div className="detail-hero-offset relative z-10 w-full">
        <div className="min-h-[70svh] w-full bg-spring shadow-[0_-24px_64px_rgba(28,27,26,0.18)]">
          <div className="mx-auto flex w-full max-w-[1180px] flex-col items-center px-5 pt-16 pb-20 sm:px-8 sm:pt-22 lg:px-12 lg:pt-26">
            <div className="h-4 w-40 rounded bg-ink/10" />
            <div className="mt-5 h-16 w-full max-w-2xl rounded bg-ink/10 sm:h-20" />
            <div className="mt-14 grid w-full grid-cols-1 gap-10 border-b border-ink/12 pb-14 md:grid-cols-12 md:gap-12">
              <div className="flex flex-col gap-3 md:col-span-4">
                <div className="h-9 w-48 rounded bg-ink/10" />
                <div className="mt-2 h-3.5 w-36 rounded bg-ink/8" />
                <div className="h-3.5 w-32 rounded bg-ink/8" />
                <div className="h-3.5 w-28 rounded bg-ink/8" />
              </div>
              <div className="flex flex-col gap-3 md:col-span-8 md:pl-4">
                <div className="h-4 w-full rounded bg-ink/8" />
                <div className="h-4 w-11/12 rounded bg-ink/8" />
                <div className="h-4 w-4/5 rounded bg-ink/8" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

async function ProjectDetailContent({
  params,
}: {
  params: PageProps<"/projects/[id]">["params"];
}) {
  const { id } = await params;
  const project = getProjectById(id);

  if (!project) {
    notFound();
  }

  const nextProject = getNextProject(project.id);

  return <ProjectDetailView project={project} nextProject={nextProject} />;
}

export default function ProjectDetailPage({
  params,
}: PageProps<"/projects/[id]">) {
  return (
    <Suspense fallback={<ProjectDetailFallback />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
