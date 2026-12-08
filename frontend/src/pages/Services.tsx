import { Link } from "react-router-dom";
import Meta from "../components/Meta";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { process, services } from "../data/services";
import { whatsappLink, whatsappMessages } from "../data/site";

export default function Services() {
  return (
    <>
      <Meta
        title="Services — Luus Interiors"
        description="Residential interior design, commercial and office interiors, imported furniture sourcing and styling — Luus Interiors, Abuja."
      />

      {/* Header */}
      <header className="bg-espresso pb-16 pt-36 md:pb-20 md:pt-44">
        <div className="shell">
          <Reveal>
            <p className="eyebrow text-bronze-light">What We Do</p>
            <h1 className="mt-5 max-w-3xl text-4xl leading-tight tracking-tight text-ivory md:text-6xl">
              Services
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/70 md:text-lg">
              Four ways to work with Luus Interiors — from full interior design
              to the final accessory. Final scope confirmed with the studio.
            </p>
          </Reveal>
        </div>
      </header>

      {/* Service blocks */}
      {services.map((service, i) => (
        <section
          key={service.slug}
          className={`py-16 md:py-24 ${i % 2 === 1 ? "bg-ivory-soft" : ""}`}
          aria-labelledby={`service-${service.slug}`}
        >
          <div className="shell grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal
              className={
                i % 2 === 1 ? "lg:order-2" : undefined
              }
            >
              <div className="aspect-[4/3] overflow-hidden bg-ivory-deep">
                <img
                  src={service.image}
                  alt={service.title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </Reveal>

            <Reveal delay={0.1} className={i % 2 === 1 ? "lg:order-1" : undefined}>
              <p className="eyebrow">{`0${i + 1}`}</p>
              <h2
                id={`service-${service.slug}`}
                className="mt-4 text-3xl leading-tight tracking-tight text-espresso md:text-4xl"
              >
                {service.title}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-espresso-light md:text-lg">
                {service.description}
              </p>
              <ul className="mt-7 space-y-3">
                {service.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm text-espresso"
                  >
                    <span aria-hidden="true" className="mt-1 text-bronze-dark">
                      ●
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <a
                href={whatsappLink(
                  `Hello Luus Interiors 👋 I'm interested in ${service.title}. Could we discuss it?`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline mt-8"
              >
                Enquire About This Service
              </a>
            </Reveal>
          </div>
        </section>
      ))}

      {/* Process */}
      <section className="bg-espresso py-20 md:py-28" aria-labelledby="services-process">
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
                    id={i === 0 ? "services-process" : undefined}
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

          <Reveal>
            <div className="mt-14 flex flex-wrap gap-4">
              <Link to="/contact" className="btn-light">
                Start a Project
              </Link>
              <a
                href={whatsappLink(whatsappMessages.furniture)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost-light"
              >
                Ask About Furniture
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
