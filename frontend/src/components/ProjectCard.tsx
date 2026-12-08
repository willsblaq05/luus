import { Link } from "react-router-dom";
import { assetUrl } from "../api/client";
import type { Project } from "../types/content";

interface ProjectCardProps {
  project: Project;
  priority?: boolean;
}

export default function ProjectCard({ project, priority = false }: ProjectCardProps) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bronze"
    >
      <div className="relative overflow-hidden bg-ivory-deep">
        <div className="aspect-[4/5] w-full">
          <img
            src={assetUrl(project.images[0] || "/images/hero.webp")}
            alt={`${project.title} — interior project by Luus Interiors, ${project.location}`}
            className="h-full w-full object-cover img-zoom"
            loading={priority ? "eager" : "lazy"}
            decoding="async"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <span className="absolute bottom-4 left-4 translate-y-2 text-xs uppercase tracking-wider2 text-ivory opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          View Project →
        </span>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className="text-lg tracking-tight text-espresso transition-colors group-hover:text-bronze-dark md:text-xl">
          {project.title}
        </h3>
        <span className="shrink-0 text-[0.65rem] uppercase tracking-wider2 text-walnut">
          {project.category}
        </span>
      </div>
      <p className="mt-1 text-xs uppercase tracking-wider2 text-walnut-light">
        {project.location}
      </p>
    </Link>
  );
}
