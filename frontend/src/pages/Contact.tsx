import { useState, type FormEvent } from "react";
import Meta from "../components/Meta";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { site, whatsappLink, whatsappMessages } from "../data/site";

const projectTypes = [
  "Residential Interior Design",
  "Commercial / Office Interior",
  "Furniture Sourcing",
  "Styling & Accessories",
  "Not sure yet",
];

const budgets = [
  "Under ₦500k",
  "₦500k – ₦1m",
  "₦1m – ₦2.5m",
  "Above ₦2.5m",
  "Not sure yet",
];

const timelines = ["Immediately", "Within 1–2 months", "In 3+ months", "Flexible"];

const inputClass =
  "w-full border border-espresso/20 bg-ivory px-4 py-3.5 text-sm text-espresso placeholder:text-walnut-light transition-colors focus:border-bronze focus:outline-none";

const labelClass =
  "block text-xs font-medium uppercase tracking-wider2 text-espresso";

export default function Contact() {
  const [sent, setSent] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    // No backend in this concept — the form composes a WhatsApp message
    // (brief §7: WhatsApp is the brand's existing enquiry channel).
    const message = [
      "Hello Luus Interiors 👋 I'd like to start a project (from your website).",
      "",
      `Name: ${data.get("name") ?? ""}`,
      `Email: ${data.get("email") ?? ""}`,
      `Phone: ${data.get("phone") ?? ""}`,
      `Project type: ${data.get("projectType") ?? ""}`,
      `Location: ${data.get("location") ?? ""}`,
      `Budget: ${data.get("budget") ?? ""}`,
      `Timeline: ${data.get("timeline") ?? ""}`,
      "",
      `Brief: ${data.get("brief") ?? ""}`,
    ].join("\n");

    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
    setSent(true);
  }

  return (
    <>
      <Meta
        title="Contact — Luus Interiors"
        description="Start an interior design project with Luus Interiors. Chat with us on WhatsApp or send an enquiry — Abuja, Nigeria."
      />

      {/* Header */}
      <header className="bg-espresso pb-16 pt-36 md:pb-20 md:pt-44">
        <div className="shell">
          <Reveal>
            <p className="eyebrow text-bronze-light">Contact</p>
            <h1 className="mt-5 max-w-3xl text-4xl leading-tight tracking-tight text-ivory md:text-6xl">
              Let's talk about your space
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/70 md:text-lg">
              Tell us a little about your project — we'll continue the
              conversation on WhatsApp.
            </p>
          </Reveal>
        </div>
      </header>

      <section className="py-16 md:py-24">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Form */}
          <div className="lg:col-span-7">
            <Reveal>
              <SectionHeading
                eyebrow="Start a Project"
                title="Tell us what you have in mind"
              />

              {sent ? (
                <div
                  role="status"
                  className="mt-10 border border-bronze/40 bg-ivory-soft p-8"
                >
                  <h3 className="text-2xl text-espresso">
                    Your enquiry is ready
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-espresso-light">
                    We've opened WhatsApp with your project details — press
                    send there and we'll take it from there. If the window
                    didn't open, use the WhatsApp button at the bottom right.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="btn-outline mt-6"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-10 grid gap-6">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className={labelClass}>
                        Name *
                      </label>
                      <input
                        id="name"
                        name="name"
                        required
                        autoComplete="name"
                        placeholder="Your full name"
                        className={`${inputClass} mt-2`}
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className={labelClass}>
                        Email *
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        className={`${inputClass} mt-2`}
                      />
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className={labelClass}>
                        Phone
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+234 ..."
                        className={`${inputClass} mt-2`}
                      />
                    </div>
                    <div>
                      <label htmlFor="projectType" className={labelClass}>
                        Project Type
                      </label>
                      <select
                        id="projectType"
                        name="projectType"
                        defaultValue=""
                        className={`${inputClass} mt-2`}
                      >
                        <option value="" disabled>
                          Select one…
                        </option>
                        {projectTypes.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="location" className={labelClass}>
                        Project Location
                      </label>
                      <input
                        id="location"
                        name="location"
                        placeholder="e.g. Maitama, Abuja"
                        className={`${inputClass} mt-2`}
                      />
                    </div>
                    <div>
                      <label htmlFor="budget" className={labelClass}>
                        Budget Range
                      </label>
                      <select
                        id="budget"
                        name="budget"
                        defaultValue=""
                        className={`${inputClass} mt-2`}
                      >
                        <option value="" disabled>
                          Select one…
                        </option>
                        {budgets.map((b) => (
                          <option key={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="timeline" className={labelClass}>
                      Estimated Timeline
                    </label>
                    <select
                      id="timeline"
                      name="timeline"
                      defaultValue=""
                      className={`${inputClass} mt-2`}
                    >
                      <option value="" disabled>
                        Select one…
                      </option>
                      {timelines.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="brief" className={labelClass}>
                      Project Brief *
                    </label>
                    <textarea
                      id="brief"
                      name="brief"
                      required
                      rows={5}
                      placeholder="Tell us about the space, what you'd like to achieve, and any rooms involved…"
                      className={`${inputClass} mt-2 resize-y`}
                    />
                  </div>

                  <p className="text-xs leading-relaxed text-walnut">
                    Submitting opens WhatsApp with your details pre-filled —
                    nothing is stored on this site.
                  </p>

                  <button type="submit" className="btn-primary justify-self-start">
                    Send Enquiry via WhatsApp
                  </button>
                </form>
              )}
            </Reveal>
          </div>

          {/* Direct contact */}
          <aside className="lg:col-span-5">
            <Reveal delay={0.1}>
              <div className="bg-espresso p-8 text-ivory md:p-10">
                <p className="eyebrow text-bronze-light">Other Ways to Reach Us</p>

                <div className="mt-8 space-y-7">
                  <div>
                    <p className="text-xs uppercase tracking-wider2 text-ivory/50">
                      WhatsApp
                    </p>
                    <a
                      href={whatsappLink(whatsappMessages.general)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block font-display text-2xl text-ivory link-underline"
                    >
                      {site.whatsapp.display}
                    </a>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wider2 text-ivory/50">
                      Instagram
                    </p>
                    <a
                      href={site.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block font-display text-2xl text-ivory link-underline"
                    >
                      {site.social.instagramHandle}
                    </a>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wider2 text-ivory/50">
                      Location
                    </p>
                    <p className="mt-1 font-display text-2xl text-ivory">
                      {site.location}
                    </p>
                  </div>
                </div>

                <div className="mt-9 flex flex-col gap-3">
                  <a
                    href={whatsappLink(whatsappMessages.consultation)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-light"
                  >
                    Book a Consultation
                  </a>
                  <a
                    href={whatsappLink(whatsappMessages.furniture)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost-light"
                  >
                    Ask About Furniture
                  </a>
                </div>
              </div>

              <p className="mt-6 text-xs leading-relaxed text-walnut">
                Luus Interiors serves homes and offices across Abuja. Business
                address and office hours to be confirmed with the studio before
                launch.
              </p>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  );
}
