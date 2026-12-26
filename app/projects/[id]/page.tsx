import type { Metadata } from "next";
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
    return { title: "Project Not Found — sayeed-dev" };
  }

  return {
    title: `${project.name} — sayeed-dev`,
    description: `${project.name}: ${project.type} built with ${project.tech.slice(0, 4).join(", ")}.`,
  };
}

export default async function ProjectDetailPage({
  params,
}: PageProps<"/projects/[id]">) {
  const { id } = await params;
  const project = getProjectById(id);

  if (!project) {
    notFound();
  }

  const nextProject = getNextProject(project.id);

  return <ProjectDetailView project={project} nextProject={nextProject} />;
}
