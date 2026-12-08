export const site = {
  name: "Luus Interiors",
  tagline: "Home & Office Interior Décor",
  location: "Abuja, Nigeria",
  heroStatement:
    "Thoughtfully curated spaces for living, working and experiencing more.",

  // From the brand's Instagram bio
  services_short: [
    "Space Management",
    "Imported Furniture",
    "Home & Office Interior Accessories",
    "Interior Décor",
  ],

  whatsapp: {
    // From the brand's Instagram bio link
    number: "2348066604671",
    display: "+234 806 660 4671",
    // Pre-filled welcome message used in their Instagram bio link
    welcomeMessage: "Welcome to luusinteriors and decor 😊",
  },

  social: {
    instagram: "https://www.instagram.com/luusinteriors_/",
    instagramHandle: "@luusinteriors_",
    threads: "https://www.threads.com/@luusinteriors_",
  },

  nav: [
    { label: "Home", to: "/" },
    { label: "Projects", to: "/projects" },
    { label: "Catalogue", to: "/catalogue" },
    { label: "Services", to: "/services" },
    { label: "About", to: "/about" },
    { label: "Contact", to: "/contact" },
  ],
} as const;

/**
 * Build a WhatsApp link with a pre-filled message.
 * Different CTAs can send service-specific opening messages (per brief §7).
 */
export function whatsappLink(message: string = site.whatsapp.welcomeMessage) {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

export const whatsappMessages = {
  startProject:
    "Hello Luus Interiors 👋 I'd like to start an interior design project. Could we discuss the details?",
  furniture:
    "Hello Luus Interiors 👋 I'm interested in your imported furniture. Could you share more details?",
  consultation:
    "Hello Luus Interiors 👋 I'd like to book a consultation for my space.",
  general:
    "Hello Luus Interiors 👋 I found your website and I'd like to make an enquiry.",
} as const;
