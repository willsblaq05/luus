import { Link } from "react-router-dom";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { site } from "../data/site";

const highlights = [
  { label: "Project Nynne", to: "/projects/project-nynne", img: "/images/project-nynne-2.webp" },
  { label: "Project Heavens", to: "/projects/project-heavens", img: "/images/project-heavens-2.webp" },
  { label: "Jahi 2 Project", to: "/projects/jahi-2-project", img: "/images/jahi-2-2.webp" },
  { label: "Katkp Project", to: "/projects/katkp-project", img: "/images/katkp-2.webp" },
  { label: "Project PT", to: "/projects/project-pt", img: "/images/project-pt-2.webp" },
];

/** Curated strip referencing the brand's Instagram project highlights.
 *  Lightweight links instead of heavy third-party embeds (brief §5, section 7). */
export default function InstagramStrip() {
  return (
    <section className="bg-espresso py-20 md:py-28" aria-labelledby="social-heading">
      <div className="shell">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="Follow Along"
              title="More projects, daily."
              light
            />
            <a
              href={site.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-light self-start md:self-auto"
            >
              {site.social.instagramHandle} on Instagram
            </a>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {highlights.map((h, i) => (
            <Reveal key={h.label} delay={i * 0.06}>
              <Link
                to={h.to}
                className="group relative block aspect-square overflow-hidden bg-espresso-soft"
              >
                <img
                  src={h.img}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover opacity-75 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-espresso/85 to-espresso/10 p-4">
                  <span className="text-xs uppercase tracking-wider2 text-ivory/90 transition-colors group-hover:text-bronze-light">
                    {h.label}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="absolute right-3 top-3 text-ivory/70 transition-colors group-hover:text-bronze-light"
                >
                  ↗
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
