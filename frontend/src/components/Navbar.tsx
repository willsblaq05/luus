import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { site, whatsappLink, whatsappMessages } from "../data/site";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-elegant ${
        solid
          ? "border-b border-espresso/10 bg-ivory/95 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="shell flex h-20 items-center justify-between">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="group flex items-center"
          aria-label="Luus Interiors — home"
        >
          <img
            src={solid ? "/images/logo-dark.png" : "/images/logo-light.png"}
            alt=""
            width={83}
            height={38}
            className="h-8 w-auto md:h-9"
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-9 md:flex" aria-label="Main">
          {site.nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `link-underline text-xs font-medium uppercase tracking-wider2 transition-colors ${
                  solid
                    ? isActive
                      ? "text-bronze-dark"
                      : "text-espresso hover:text-bronze-dark"
                    : isActive
                      ? "text-bronze-light"
                      : "text-ivory/85 hover:text-ivory"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <a
            href={whatsappLink(whatsappMessages.startProject)}
            target="_blank"
            rel="noopener noreferrer"
            className={solid ? "btn-primary" : "btn-light"}
          >
            Start a Project
          </a>
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span
            className={`h-px w-6 ${solid ? "bg-espresso" : "bg-ivory"} transition-all duration-300 ${
              open ? "translate-y-[3.5px] rotate-45" : ""
            }`}
          />
          <span
            className={`h-px w-6 ${solid ? "bg-espresso" : "bg-ivory"} transition-all duration-300 ${
              open ? "-translate-y-[3.5px] -rotate-45" : ""
            }`}
          />
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden border-t border-espresso/10 bg-ivory transition-all duration-500 ease-elegant md:hidden ${
          open ? "max-h-[28rem] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav className="shell flex flex-col gap-1 py-6" aria-label="Mobile">
          {site.nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `py-3 font-display text-2xl ${
                  isActive ? "text-bronze-dark" : "text-espresso"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <a
            href={whatsappLink(whatsappMessages.startProject)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="btn-primary mt-4 self-start"
          >
            Start a Project
          </a>
        </nav>
      </div>
    </header>
  );
}
