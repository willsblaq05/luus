var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/data/projects.ts
var projects_exports = {};
__export(projects_exports, {
  featuredProjects: () => featuredProjects,
  getProject: () => getProject,
  projectCategories: () => projectCategories,
  projects: () => projects
});
module.exports = __toCommonJS(projects_exports);
var projects = [
  {
    slug: "project-nynne",
    title: "Project Nynne",
    category: "Residential",
    location: "Abuja",
    overview: "A complete home interior scheme balancing warm neutrals with layered textures \u2014 styled for comfort without losing a refined, editorial feel.",
    details: [
      "Full-space styling and furniture selection",
      "Warm neutral palette with natural textures",
      "Space planning for open living areas"
    ],
    images: ["/images/project-nynne-1.webp", "/images/project-nynne-2.webp"],
    featured: true
  },
  {
    slug: "project-heavens",
    title: "Project Heavens",
    category: "Residential",
    location: "Abuja",
    overview: "A residential interior built around light and calm \u2014 considered furniture placement and curated accessories give every room room to breathe.",
    details: [
      "Curated furniture and accessory selection",
      "Light-forward room composition",
      "Cohesive flow across rooms"
    ],
    images: ["/images/project-heavens-1.webp", "/images/project-heavens-2.webp"],
    featured: true
  },
  {
    slug: "project-cf",
    title: "Project C\u2022F",
    category: "Commercial",
    location: "Abuja",
    overview: "A commercial interior that works as hard as the people in it \u2014 display-led zoning, considered lighting and a finish that holds up to daily trade.",
    details: [
      "Display-led space planning and zoning",
      "Customer-ready layout and circulation",
      "Durable, high-traffic finishes"
    ],
    images: ["/images/project-cf-1.webp", "/images/project-cf-2.webp"],
    featured: true
  },
  {
    slug: "project-mh",
    title: "Project M\u2022H",
    category: "Residential",
    location: "Abuja",
    overview: "A modern home interior where imported furniture pieces meet soft styling \u2014 every corner composed to feel intentional and lived-in.",
    details: [
      "Imported furniture sourcing",
      "Modern, welcoming styling",
      "Detail-driven finishing"
    ],
    images: ["/images/project-mh-1.webp", "/images/project-mh-2.webp"],
    featured: true
  },
  {
    slug: "project-pt",
    title: "Project PT",
    category: "Residential",
    location: "Abuja",
    overview: "A carefully styled interior that shows how accessories transform a space \u2014 planters, textiles and d\xE9cor arranged with an editor's eye.",
    details: [
      "Styling and accessorising",
      "Planters and decorative pieces",
      "Texture and colour layering"
    ],
    images: ["/images/project-pt-1.webp", "/images/project-pt-2.webp"],
    featured: true
  },
  {
    slug: "katkp-project",
    title: "Katkp Project",
    category: "Residential",
    location: "Abuja",
    overview: "A full interior d\xE9cor scheme for a private home \u2014 from furniture selection to the final styling details, delivered as one cohesive look.",
    details: [
      "End-to-end interior d\xE9cor",
      "Furniture and accessory coordination",
      "Final styling and handover"
    ],
    images: ["/images/katkp-1.webp", "/images/katkp-2.webp"],
    featured: true
  },
  {
    slug: "jahi-2-project",
    title: "Jahi 2 Project",
    category: "Residential",
    location: "Jahi, Abuja",
    overview: "A residence in Jahi styled from the ground up \u2014 space management, imported pieces and finishing accessories brought together with restraint.",
    details: [
      "Space management and layout",
      "Imported furniture pieces",
      "Home accessorising"
    ],
    images: ["/images/jahi-2-1.webp", "/images/jahi-2-2.webp"],
    featured: false
  },
  {
    slug: "project-nynee-extension",
    title: "Nynne Extension",
    category: "Furniture",
    location: "Abuja",
    overview: "An extension of Project Nynne \u2014 additional furniture and d\xE9cor pieces selected to extend the original scheme into new spaces.",
    details: [
      "Furniture sourcing and selection",
      "Continuation of an existing scheme",
      "Seamless room-to-room consistency"
    ],
    images: ["/images/nynee-ext-1.webp", "/images/nynee-ext-2.webp"],
    featured: false
  },
  {
    slug: "planters-collection",
    title: "Planters & Green Styling",
    category: "Accessories",
    location: "Abuja",
    overview: "Curated planters and green styling accents used across Luus Interiors projects \u2014 the finishing layer that makes a space feel alive.",
    details: [
      "Curated planter selection",
      "Green styling for interiors",
      "Available as part of d\xE9cor packages"
    ],
    images: ["/images/planters-1.webp", "/images/planters-2.webp"],
    featured: false
  }
];
var projectCategories = [
  "All",
  "Residential",
  "Commercial",
  "Furniture",
  "Accessories"
];
var featuredProjects = projects.filter((p) => p.featured);
function getProject(slug) {
  return projects.find((p) => p.slug === slug);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  featuredProjects,
  getProject,
  projectCategories,
  projects
});
