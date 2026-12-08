export type ProjectCategory =
  | "Residential"
  | "Commercial"
  | "Office"
  | "Furniture"
  | "Accessories";

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  location: string;
  /** Short case-study overview — to be replaced with client-approved copy */
  overview: string;
  /** Design focus points for the detail page */
  details: string[];
  images: string[];
  featured: boolean;
}

/**
 * Project names are taken from the brand's public Instagram story highlights
 * (@luusinteriors_). Categories are provisional and must be confirmed with
 * the client before launch (brief §6: use categories only where they reflect
 * actual work).
 */
export const projects: Project[] = [
  {
    slug: "project-nynne",
    title: "Project Nynne",
    category: "Residential",
    location: "Abuja",
    overview:
      "A complete home interior scheme balancing warm neutrals with layered textures — styled for comfort without losing a refined, editorial feel.",
    details: [
      "Full-space styling and furniture selection",
      "Warm neutral palette with natural textures",
      "Space planning for open living areas",
    ],
    images: ["/images/project-nynne-1.webp", "/images/project-nynne-2.webp"],
    featured: true,
  },
  {
    slug: "project-heavens",
    title: "Project Heavens",
    category: "Residential",
    location: "Abuja",
    overview:
      "A residential interior built around light and calm — considered furniture placement and curated accessories give every room room to breathe.",
    details: [
      "Curated furniture and accessory selection",
      "Light-forward room composition",
      "Cohesive flow across rooms",
    ],
    images: ["/images/project-heavens-1.webp", "/images/project-heavens-2.webp"],
    featured: true,
  },
  {
    slug: "project-cf",
    title: "Project C•F",
    category: "Commercial",
    location: "Abuja",
    overview:
      "A commercial interior that works as hard as the people in it — display-led zoning, considered lighting and a finish that holds up to daily trade.",
    details: [
      "Display-led space planning and zoning",
      "Customer-ready layout and circulation",
      "Durable, high-traffic finishes",
    ],
    images: ["/images/project-cf-1.webp", "/images/project-cf-2.webp"],
    featured: true,
  },
  {
    slug: "project-mh",
    title: "Project M•H",
    category: "Residential",
    location: "Abuja",
    overview:
      "A modern home interior where imported furniture pieces meet soft styling — every corner composed to feel intentional and lived-in.",
    details: [
      "Imported furniture sourcing",
      "Modern, welcoming styling",
      "Detail-driven finishing",
    ],
    images: ["/images/project-mh-1.webp", "/images/project-mh-2.webp"],
    featured: true,
  },
  {
    slug: "project-pt",
    title: "Project PT",
    category: "Residential",
    location: "Abuja",
    overview:
      "A carefully styled interior that shows how accessories transform a space — planters, textiles and décor arranged with an editor's eye.",
    details: [
      "Styling and accessorising",
      "Planters and decorative pieces",
      "Texture and colour layering",
    ],
    images: ["/images/project-pt-1.webp", "/images/project-pt-2.webp"],
    featured: true,
  },
  {
    slug: "katkp-project",
    title: "Katkp Project",
    category: "Residential",
    location: "Abuja",
    overview:
      "A full interior décor scheme for a private home — from furniture selection to the final styling details, delivered as one cohesive look.",
    details: [
      "End-to-end interior décor",
      "Furniture and accessory coordination",
      "Final styling and handover",
    ],
    images: ["/images/katkp-1.webp", "/images/katkp-2.webp"],
    featured: true,
  },
  {
    slug: "jahi-2-project",
    title: "Jahi 2 Project",
    category: "Residential",
    location: "Jahi, Abuja",
    overview:
      "A residence in Jahi styled from the ground up — space management, imported pieces and finishing accessories brought together with restraint.",
    details: [
      "Space management and layout",
      "Imported furniture pieces",
      "Home accessorising",
    ],
    images: ["/images/jahi-2-1.webp", "/images/jahi-2-2.webp"],
    featured: false,
  },
  {
    slug: "project-nynee-extension",
    title: "Nynne Extension",
    category: "Furniture",
    location: "Abuja",
    overview:
      "An extension of Project Nynne — additional furniture and décor pieces selected to extend the original scheme into new spaces.",
    details: [
      "Furniture sourcing and selection",
      "Continuation of an existing scheme",
      "Seamless room-to-room consistency",
    ],
    images: ["/images/nynee-ext-1.webp", "/images/nynee-ext-2.webp"],
    featured: false,
  },
  {
    slug: "planters-collection",
    title: "Planters & Green Styling",
    category: "Accessories",
    location: "Abuja",
    overview:
      "Curated planters and green styling accents used across Luus Interiors projects — the finishing layer that makes a space feel alive.",
    details: [
      "Curated planter selection",
      "Green styling for interiors",
      "Available as part of décor packages",
    ],
    images: ["/images/planters-1.webp", "/images/planters-2.webp"],
    featured: false,
  },
];

export const projectCategories: Array<"All" | ProjectCategory> = [
  "All",
  "Residential",
  "Commercial",
  "Furniture",
  "Accessories",
];

export const featuredProjects = projects.filter((p) => p.featured);

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
