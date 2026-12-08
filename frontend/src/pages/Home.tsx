import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import Meta from "../components/Meta";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import ProjectCard from "../components/ProjectCard";
import InstagramStrip from "../components/InstagramStrip";
import { process, services } from "../data/services";
import { site, whatsappLink, whatsappMessages } from "../data/site";
import { fetchFeaturedProjects, fetchTestimonials } from "../api/client";
import type { Project, Testimonial } from "../types/content";

const philosophy = [
  {
    title: "Thoughtful Design",
    text: "Every space starts with how it will be lived in — function first, beauty always.",
  },
  {
    title: "Personal Expression",
    text: "A room should feel like the people who use it, not a showroom catalogue.",
  },
  {
    title: "Material Selection",
    text: "Textures, finishes and pieces are chosen to work together and age well.",
  },
  {
    title: "Attention to Detail",
    text: "The last five percent — styling, accessories, placement — is what finishes a space.",
  },
];

export default function Home() {
  const reduced = useReducedMotion();
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState(false);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    setProjectsLoading(true);
    fetchFeaturedProjects(controller.signal)
      .then((items) => {
        setFeaturedProjects(items);
        setProjectsError(false);
      })
      .catch((reason) => {
        if (reason instanceof Error && reason.name === "AbortError") return;
        setProjectsError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setProjectsLoading(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchTestimonials(controller.signal)
      .then(setTestimonials)
      .catch(() => setTestimonials([]));
    return () => controller.abort();
  }, []);

  return (
    <>
      <Meta
        title="Luus Interiors — Interior Design & Décor Studio, Abuja"
        description="Luus Interiors creates thoughtfully curated residential and commercial spaces in Abuja. Explore our projects and start a project today."
      />

      {/* ── Section 2: Hero ── */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-espresso">
        <img
          src="/images/hero.webp"
          alt="Styled living space by Luus Interiors"
          className="absolute inset-0 h-full w-full object-cover opacity-90"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/25 to-espresso/40" />

        <div className="shell relative z-10 pb-16 pt-32 md:pb-24">
          {/* Wrapper slides only — the h1 paints at mount (keeps LCP fast),
              supporting elements fade in separately. */}
          <motion.div
            initial={reduced ? false : { y: 32 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <motion.p
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="eyebrow text-bronze-light"
            >
              {site.tagline} — {site.location}
            </motion.p>
            <h1 className="mt-6 text-5xl leading-[1.05] tracking-tight text-ivory sm:text-6xl md:text-7xl lg:text-[5.25rem]">
              Luus Interiors
            </h1>
            <motion.p
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/80 md:text-xl"
            >
              {site.heroStatement}
            </motion.p>
            <motion.div
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="mt-10 flex flex-wrap gap-4"
            >
              <Link to="/projects" className="btn-light">
                Explore Our Work
              </Link>
              <a
                href={whatsappLink(whatsappMessages.startProject)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost-light"
              >
                Start a Project
              </a>
            </motion.div>
          </motion.div>
        </div>

        <span
          aria-hidden="true"
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-[0.65rem] uppercase tracking-widest2 text-ivory/50 md:block"
        >
          Scroll
        </span>
      </section>

      {/* ── Section 3: Featured Projects ── */}
      <section className="py-20 md:py-28" aria-labelledby="featured-heading">
        <div className="shell">
          <Reveal>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                eyebrow="Selected Work"
                title="Spaces we've curated"
                intro="A selection of residential and commercial interiors — each one shaped around the people who use it."
              />
              <Link
                to="/projects"
                className="btn-outline self-start md:self-auto"
                id="featured-heading"
              >
                See All Projects
              </Link>
            </div>
          </Reveal>

          {projectsLoading ? (
            <p className="mt-12 text-sm text-walnut" role="status">Loading selected projects…</p>
          ) : projectsError ? (
            <p className="mt-12 text-sm text-walnut" role="alert">The portfolio is temporarily unavailable.</p>
          ) : featuredProjects.length ? (
            <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProjects.slice(0, 6).map((project, i) => (
                <Reveal key={project.slug} delay={(i % 3) * 0.08}>
                  <ProjectCard project={project} priority={i < 2} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="mt-12 text-sm text-walnut">Selected projects will appear here soon.</p>
          )}
        </div>
      </section>

      {/* ── Section 4: Services ── */}
      <section
        className="bg-ivory-soft py-20 md:py-28"
        aria-labelledby="services-heading"
      >
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="What We Do"
              title="Services"
              intro="From full interior design to furniture sourcing and final styling — subject to confirmation with the studio."
            />
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {services.map((service, i) => (
              <Reveal key={service.slug} delay={i * 0.07}>
                <article className="group flex h-full flex-col bg-ivory transition-shadow duration-500 hover:shadow-xl hover:shadow-espresso/5">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="h-full w-full object-cover img-zoom"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-xl tracking-tight text-espresso">
                      {service.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-espresso-light">
                      {service.description}
                    </p>
                    <Link
                      to="/services"
                      className="mt-5 inline-block py-2 text-xs font-medium uppercase tracking-wider2 text-bronze-dark link-underline self-start"
                      id={i === 0 ? "services-heading" : undefined}
                    >
                      Learn More
                      <span className="sr-only"> about {service.title}</span>
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Section 5: Brand Philosophy ── */}
      <section className="py-20 md:py-28" aria-labelledby="philosophy-heading">
        <div className="shell grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <div className="relative">
              <div className="aspect-[4/5] overflow-hidden bg-ivory-deep">
                <img
                  src="/images/philosophy.webp"
                  alt="Detail of a styled interior by Luus Interiors"
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute -bottom-6 -right-6 hidden h-40 w-40 border border-bronze/40 md:block"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <SectionHeading
              eyebrow="Our Philosophy"
              title="Design that feels distinctly yours"
              intro="We believe a space should work beautifully and feel personal. Our approach brings together space planning, curated furniture and considered accessories — so the finished room looks composed and lives comfortably."
            />
            <dl className="mt-10 grid gap-8 sm:grid-cols-2">
              {philosophy.map((item) => (
                <div key={item.title}>
                  <dt className="font-display text-lg text-espresso">
                    {item.title}
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-espresso-light">
                    {item.text}
                  </dd>
                </div>
              ))}
            </dl>
            <Link to="/about" className="btn-outline mt-10">
              About the Studio
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ── Section 6: Design Process ── */}
      <section className="bg-espresso py-20 md:py-28" aria-labelledby="process-heading">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="How We Work"
              title="A considered process"
              intro="Five steps from first conversation to final handover."
              light
            />
          </Reveal>

          <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {process.map((step, i) => (
              <li key={step.step} className="border-t border-ivory/20 pt-5">
                <Reveal delay={i * 0.06}>
                  <span
                    id={i === 0 ? "process-heading" : undefined}
                    className="font-display text-sm tracking-widest2 text-bronze-light"
                  >
                    {step.step}
                  </span>
                  <h3 className="mt-3 text-xl text-ivory">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/60">
                    {step.description}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="bg-ivory-soft py-20 md:py-28" aria-labelledby="testimonials-heading">
          <div className="shell">
            <Reveal>
              <SectionHeading
                eyebrow="Client Notes"
                title="Kind words from our clients"
              />
            </Reveal>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((testimonial, index) => (
                <Reveal key={testimonial.id} delay={index * 0.07}>
                  <article className="h-full border-t-2 border-bronze bg-ivory p-7">
                    <div className="text-bronze-dark" aria-label={`${testimonial.rating} out of 5 stars`}>
                      {"★".repeat(testimonial.rating)}
                    </div>
                    <blockquote className="mt-5 text-lg leading-relaxed text-espresso">
                      “{testimonial.quote}”
                    </blockquote>
                    <p className="mt-6 text-sm font-medium text-espresso">{testimonial.client_name}</p>
                    {testimonial.project_name && (
                      <p className="mt-1 text-xs uppercase tracking-wider2 text-walnut">{testimonial.project_name}</p>
                    )}
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Section 7: Instagram / Journal ── */}
      <InstagramStrip />

      {/* ── Section 9: Contact CTA ── */}
      <section className="py-24 md:py-32" aria-labelledby="cta-heading">
        <div className="shell text-center">
          <Reveal>
            <p className="eyebrow" id="cta-heading">
              Start a Conversation
            </p>
            <h2 className="mx-auto mt-5 max-w-3xl text-balance text-4xl leading-tight tracking-tight text-espresso md:text-5xl lg:text-[3.5rem]">
              Let's create a space that feels distinctly yours.
            </h2>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link to="/contact" className="btn-primary">
                Start a Project
              </Link>
              <a
                href={whatsappLink(whatsappMessages.consultation)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                Book a Consultation
              </a>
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
