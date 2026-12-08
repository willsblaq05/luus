import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Meta from "../components/Meta";
import Reveal from "../components/Reveal";
import ProjectCard from "../components/ProjectCard";
import { assetUrl, fetchProjectBySlug, fetchProjectTestimonials } from "../api/client";
import { useProjects } from "../hooks/useProjects";
import { whatsappLink, whatsappMessages } from "../data/site";
import type { Project, Testimonial } from "../types/content";

export default function ProjectDetail() {
  const { slug } = useParams();
  const { projects, loading: projectsLoading } = useProjects();
  const [project, setProject] = useState<Project | null>(null);
  const [projectLoading, setProjectLoading] = useState(true);
  const [projectError, setProjectError] = useState("");
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    setProjectLoading(true);
    setProjectError("");
    fetchProjectBySlug(slug, controller.signal)
      .then(setProject)
      .catch((reason) => {
        if (reason instanceof Error && reason.name === "AbortError") return;
        setProjectError(reason instanceof Error ? reason.message : "Could not load project.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setProjectLoading(false);
      });
    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    fetchProjectTestimonials(slug, controller.signal)
      .then(setTestimonials)
      .catch(() => setTestimonials([]));
    return () => controller.abort();
  }, [slug]);

  if (projectLoading || projectsLoading) return <main className="shell py-32 text-sm text-walnut" role="status">Loading project…</main>;
  if (projectError === "PROJECT_NOT_FOUND") return <main className="shell py-32"><h1 className="text-4xl">Project not found</h1><Link to="/projects" className="btn-outline mt-8">Back to Projects</Link></main>;
  if (projectError) return <main className="shell py-32 text-sm text-walnut" role="alert">Project details are temporarily unavailable.</main>;
  if (!project) return <main className="shell py-32"><h1 className="text-4xl">Project not found</h1><Link to="/projects" className="btn-outline mt-8">Back to Projects</Link></main>;

  const related = projects
    .filter((p) => p.slug !== project.slug && p.category === project.category)
    .slice(0, 3);
  const fallbackRelated = projects
    .filter((p) => p.slug !== project.slug)
    .slice(0, 3);
  const relatedToShow = related.length > 0 ? related : fallbackRelated;

  return (
    <>
      <Meta
        title={`${project.title} — Luus Interiors`}
        description={`${project.title} — a ${project.category.toLowerCase()} interior project by Luus Interiors in ${project.location}. ${project.overview}`}
      />

      {/* Hero */}
      <header className="relative min-h-[70svh] overflow-hidden bg-espresso">
        <img
          src={assetUrl(project.images[0] || "/images/hero.webp")}
          alt={`${project.title} — ${project.category} interior, ${project.location}`}
          className="absolute inset-0 h-full w-full object-cover opacity-85"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/30 to-espresso/50" />
        <div className="shell relative z-10 flex min-h-[70svh] flex-col justify-end pb-14 pt-36">
          <Reveal>
            <Link
              to="/projects"
              className="inline-block py-1.5 text-xs uppercase tracking-wider2 text-ivory/70 link-underline hover:text-ivory"
            >
              ← All Projects
            </Link>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="border border-ivory/30 px-3 py-1 text-[0.65rem] uppercase tracking-wider2 text-ivory/80">
                {project.category}
              </span>
              <span className="border border-ivory/30 px-3 py-1 text-[0.65rem] uppercase tracking-wider2 text-ivory/80">
                {project.location}
              </span>
            </div>
            <h1 className="mt-5 max-w-3xl text-4xl leading-tight tracking-tight text-ivory md:text-6xl">
              {project.title}
            </h1>
          </Reveal>
        </div>
      </header>

      {/* Overview */}
      <section className="py-16 md:py-24">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow">Project Overview</p>
              <p className="mt-6 text-lg leading-relaxed text-espresso md:text-xl">
                {project.overview}
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-5">
            <Reveal delay={0.1}>
              <p className="eyebrow">Design Focus</p>
              <ul className="mt-6 space-y-4">
                {project.details.map((d) => (
                  <li
                    key={d}
                    className="flex gap-4 border-b border-espresso/10 pb-4 text-sm leading-relaxed text-espresso-light"
                  >
                    <span aria-hidden="true" className="text-bronze-dark">
                      ●
                    </span>
                    {d}
                  </li>
                ))}
              </ul>
              <a
                href={whatsappLink(
                  `Hello Luus Interiors 👋 I saw "${project.title}" on your website and I'd like to discuss a similar project.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-8"
              >
                Enquire About This Project
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section aria-label="Project photographs">
        <div className="shell grid gap-6 md:grid-cols-2">
          {project.images.map((src, i) => (
            <Reveal key={src} delay={i * 0.08}>
              <div
                className={`overflow-hidden bg-ivory-deep ${
                  i === 0 ? "aspect-[4/3]" : "aspect-[4/5]"
                }`}
              >
                <img
                  src={assetUrl(src)}
                  alt={`${project.title} — photograph ${i + 1}`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="bg-ivory-soft py-16 md:py-20" aria-label="Client testimonial">
          <div className="shell">
            {testimonials.map((testimonial) => (
              <Reveal key={testimonial.id}>
                <blockquote className="mx-auto max-w-3xl text-center text-2xl leading-relaxed text-espresso md:text-3xl">
                  “{testimonial.quote}”
                </blockquote>
                <div className="mt-6 text-center">
                  <p className="text-sm font-medium text-espresso">{testimonial.client_name}</p>
                  <p className="mt-1 text-xs text-walnut" aria-label={`${testimonial.rating} out of 5 stars`}>
                    {"★".repeat(testimonial.rating)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Related */}
      <section className="py-20 md:py-28" aria-labelledby="related-heading">
        <div className="shell">
          <Reveal>
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow">Keep Exploring</p>
                <h2
                  id="related-heading"
                  className="mt-4 text-3xl tracking-tight text-espresso md:text-4xl"
                >
                  Related Projects
                </h2>
              </div>
              <Link
                to="/projects"
                className="hidden text-xs font-medium uppercase tracking-wider2 text-bronze-dark link-underline md:block"
              >
                View All
              </Link>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {relatedToShow.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.07}>
                <ProjectCard project={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ivory-soft py-20 md:py-24">
        <div className="shell text-center">
          <Reveal>
            <h2 className="mx-auto max-w-2xl text-balance text-3xl leading-tight tracking-tight text-espresso md:text-4xl">
              Ready to create a space like this one?
            </h2>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/contact" className="btn-primary">
                Start a Project
              </Link>
              <a
                href={whatsappLink(whatsappMessages.general)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                WhatsApp Us
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
