import { Link } from "react-router-dom";
import Meta from "../components/Meta";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import InstagramStrip from "../components/InstagramStrip";
import { site, whatsappLink, whatsappMessages } from "../data/site";

const values = [
  {
    title: "Thoughtful Design",
    text: "Every decision — layout, material, piece — is made for how the space is actually used.",
  },
  {
    title: "Function First",
    text: "Beautiful rooms still have to work. Comfort and flow are designed in from the start.",
  },
  {
    title: "Curated, Not Cluttered",
    text: "We edit as much as we add — the right pieces, placed with intention.",
  },
  {
    title: "Personal Expression",
    text: "Your space should tell your story, not follow a template.",
  },
];

export default function About() {
  return (
    <>
      <Meta
        title="About — Luus Interiors"
        description="Luus Interiors is an Abuja-based home and office interior décor studio — space management, imported furniture and curated accessories."
      />

      {/* Header */}
      <header className="bg-espresso pb-16 pt-36 md:pb-20 md:pt-44">
        <div className="shell">
          <Reveal>
            <p className="eyebrow text-bronze-light">About</p>
            <h1 className="mt-5 max-w-3xl text-4xl leading-tight tracking-tight text-ivory md:text-6xl">
              The studio behind the spaces
            </h1>
          </Reveal>
        </div>
      </header>

      {/* Story */}
      <section className="py-16 md:py-24">
        <div className="shell grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="Who We Are"
              title="Home and office interior décor, done with care"
              intro={`Luus Interiors is an interior décor studio based in ${site.location}, working across homes and offices — space management, imported furniture, and the accessories that finish a room.`}
            />
            <p className="mt-6 text-base leading-relaxed text-espresso-light">
              Our work is built on a simple belief: a space should be as
              functional as it is beautiful. We plan spaces carefully, source
              furniture with an eye for quality, and style every room down to
              the details — so the result feels considered, personal and
              complete.
            </p>
            <p className="mt-4 text-base leading-relaxed text-espresso-light">
              From full-room transformations to single-space refreshes, every
              project gets the same attention.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/projects" className="btn-primary">
                View Our Work
              </Link>
              <Link to="/contact" className="btn-outline">
                Start a Project
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="aspect-[4/5] overflow-hidden bg-ivory-deep">
              <img
                src="/images/about.webp"
                alt="Interior styling detail by Luus Interiors"
                className="h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="bg-ivory-soft py-20 md:py-28" aria-labelledby="values-heading">
        <div className="shell">
          <Reveal>
            <SectionHeading
              eyebrow="Our Approach"
              title="What guides the work"
            />
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.07}>
                <article
                  className="h-full border-t-2 border-bronze bg-ivory p-7"
                  id={i === 0 ? "values-heading" : undefined}
                >
                  <h3 className="text-xl tracking-tight text-espresso">
                    {v.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-espresso-light">
                    {v.text}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram */}
      <InstagramStrip />

      {/* CTA */}
      <section className="py-24 md:py-28">
        <div className="shell text-center">
          <Reveal>
            <p className="eyebrow">Work With Us</p>
            <h2 className="mx-auto mt-5 max-w-2xl text-balance text-3xl leading-tight tracking-tight text-espresso md:text-4xl">
              Let's create a space that feels distinctly yours.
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
