export type ProjectCategory =
  | "Residential"
  | "Commercial"
  | "Office"
  | "Furniture"
  | "Accessories";

export interface Project {
  id?: number;
  slug: string;
  title: string;
  category: string;
  location: string;
  overview: string;
  details: string[];
  images: string[];
  featured: boolean;
  sort_order?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id?: number;
  slug: string;
  name: string;
  description: string;
  category: string;
  price_label: string;
  images: string[];
  in_stock: boolean;
  featured: boolean;
  sort_order?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Testimonial {
  id: string;
  project_id?: number | null;
  quote: string;
  client_name: string;
  project_name: string;
  rating: number;
  photo_url: string;
  published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}
