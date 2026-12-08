import { Link } from "react-router-dom";
import { site, whatsappLink, whatsappMessages } from "../data/site";

export default function Footer() {
  return (
    <footer className="bg-espresso text-ivory">
      <div className="shell grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4 lg:py-20">
        {/* Brand */}
        <div className="lg:col-span-2">
          <Link to="/" aria-label="Luus Interiors — home" className="inline-flex">
            <img
              src="/images/logo-light.png"
              alt="Luus Interiors"
              width={83}
              height={38}
              className="h-9 w-auto"
            />
          </Link>
          <p className="mt-1 text-[0.65rem] uppercase tracking-widest2 text-ivory/50">
            {site.tagline}
          </p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/60">
            Thoughtfully curated spaces for living, working and experiencing
            more. {site.location}.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={whatsappLink(whatsappMessages.startProject)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-light"
            >
              WhatsApp Us
            </a>
            <a
              href={site.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-light"
            >
              Instagram
            </a>
          </div>
        </div>

        {/* Navigate */}
        <div>
          <p className="text-xs font-medium uppercase tracking-wider2 text-bronze-light">
            Navigate
          </p>
          <ul className="mt-5 space-y-2 text-sm text-ivory/70">
            {site.nav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="inline-block py-1 link-underline hover:text-ivory">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="text-xs font-medium uppercase tracking-wider2 text-bronze-light">
            Contact
          </p>
          <ul className="mt-5 space-y-2 text-sm text-ivory/70">
            <li>
              <a
                href={whatsappLink(whatsappMessages.general)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block py-1 link-underline hover:text-ivory"
              >
                {site.whatsapp.display}
              </a>
            </li>
            <li>{site.location}</li>
            <li>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block py-1 link-underline hover:text-ivory"
              >
                {site.social.instagramHandle}
              </a>
            </li>
            <li>
              <a
                href={site.social.threads}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block py-1 link-underline hover:text-ivory"
              >
                Threads
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="shell flex flex-col gap-2 py-6 text-[0.7rem] uppercase tracking-wider2 text-ivory/70 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Luus Interiors. All rights reserved.</p>
          <p>Independent design concept — not the official Luus Interiors website.</p>
        </div>
      </div>
    </footer>
  );
}
