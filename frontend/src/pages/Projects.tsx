import { useState } from "react";
import Meta from "../components/Meta";
import Reveal from "../components/Reveal";
import ProjectCard from "../components/ProjectCard";
import { useProjects } from "../hooks/useProjects";

export default function Projects() {
  const { projects, loading, error } = useProjects();
  const [filter, setFilter] = useState("All");
  const projectCategories = ["All", ...new Set(projects.map((project) => project.category))];

  const visible =
    filter === "All"
      ? projects
      : projects.filter((p) => p.category === filter);

  return (
    <>
      <Meta
        title="Projects — Luus Interiors"
        description="Explore completed interior design and décor projects by Luus Interiors in Abuja — residential, commercial, furniture and accessory work."
      />

      {/* Page header */}
      <header className="bg-espresso pb-16 pt-36 md:pb-20 md:pt-44">
        <div className="shell">
          <Reveal>
            <p className="eyebrow text-bronze-light">Portfolio</p>
            <h1 className="mt-5 max-w-3xl text-4xl leading-tight tracking-tight text-ivory md:text-6xl">
              Our Projects
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/70 md:text-lg">
              Completed interiors from across Abuja — browse by category to find
              work like yours.
            </p>
          </Reveal>
        </div>
      </header>

      {/* Filters + grid */}
      <section className="py-14 md:py-20">
        <div className="shell">
          <Reveal>
            <div
              className="flex flex-wrap gap-3 border-b border-espresso/10 pb-6"
              role="group"
              aria-label="Filter projects by category"
            >
              {projectCategories.map((cat) => {
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilter(cat)}
                    aria-pressed={active}
                    className={`px-5 py-2.5 text-xs font-medium uppercase tracking-wider2 transition-all duration-300 ease-elegant focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze ${
                      active
                        ? "bg-espresso text-ivory"
                        : "border border-espresso/20 text-espresso hover:border-espresso"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </Reveal>

          <h2 className="sr-only">
            {filter === "All" ? "All projects" : `${filter} projects`}
          </h2>

          {loading ? (
            <p className="py-20 text-center text-sm uppercase tracking-wider2 text-walnut" role="status">Loading projects…</p>
          ) : error ? (
            <p className="py-20 text-center text-sm text-walnut" role="alert">The portfolio is temporarily unavailable. Please try again later.</p>
          ) : visible.length ? (
            <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((project, i) => (
                <Reveal key={project.slug} delay={(i % 3) * 0.07}>
                  <ProjectCard project={project} priority={i < 2} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="py-20 text-center text-sm uppercase tracking-wider2 text-walnut">
              No projects in this category yet.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
