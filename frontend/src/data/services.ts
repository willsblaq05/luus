export interface Service {
  slug: string;
  title: string;
  description: string;
  points: string[];
  image: string;
}

/**
 * Services are derived from the brand's Instagram bio:
 * ☘️ Space Management · 🛋 Imported Furniture · 💐 Home/Office interior
 * accessories · Home And Office Interior Decor. Final wording and scope
 * to be confirmed with the client (brief §5, Phase 1).
 */
export const services: Service[] = [
  {
    slug: "residential-interior-design",
    title: "Residential Interior Design",
    description:
      "Complete home interiors — from space planning and furniture selection to the final styling. We shape rooms that feel personal, functional and beautifully finished.",
    points: [
      "Space planning and layout",
      "Furniture and material selection",
      "Full-space styling and finishing",
    ],
    image: "/images/service-residential.webp",
  },
  {
    slug: "commercial-office-interiors",
    title: "Commercial & Office Interiors",
    description:
      "From salons and studios to offices and retail — commercial spaces designed to impress the people who visit them and support the people who use them. Professional, comfortable and thoughtfully organised.",
    points: [
      "Space management and layout",
      "Reception and lounge areas",
      "Durable, client-ready finishes",
    ],
    image: "/images/service-office.webp",
  },
  {
    slug: "furniture-sourcing",
    title: "Furniture Sourcing",
    description:
      "Imported furniture pieces sourced to suit your space, taste and budget — selected for quality, character and how well they live together.",
    points: [
      "Imported furniture selection",
      "Pieces matched to your space",
      "Coordinated room schemes",
    ],
    image: "/images/service-furniture.webp",
  },
  {
    slug: "styling-accessories",
    title: "Styling & Accessories",
    description:
      "The finishing layer — home and office interior accessories, planters and décor details that turn a furnished room into a finished space.",
    points: [
      "Décor and accessory curation",
      "Planters and styling pieces",
      "Final-room composition",
    ],
    image: "/images/service-accessories.webp",
  },
];

export const process = [
  {
    step: "01",
    title: "Discovery",
    description:
      "We learn about your space, how you live or work in it, and what you want it to feel like.",
  },
  {
    step: "02",
    title: "Concept",
    description:
      "A clear direction — palette, materials and layout ideas agreed before anything is sourced.",
  },
  {
    step: "03",
    title: "Design Development",
    description:
      "Furniture, finishes and accessories are selected and refined into a complete scheme.",
  },
  {
    step: "04",
    title: "Execution",
    description:
      "Sourcing, delivery and installation coordinated — the plan becomes a real space.",
  },
  {
    step: "05",
    title: "Handover",
    description:
      "Final styling and a walkthrough of your finished space, down to the last detail.",
  },
];
