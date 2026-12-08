import type { Product, Project, Testimonial } from "../types/content";

export const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8001").replace(/\/$/, "");

export function assetUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/uploads/")) return `${API_BASE}${path}`;
  return path;
}

export async function fetchProjects(signal?: AbortSignal): Promise<Project[]> {
  return fetchCollection<Project>("projects", signal);
}

export async function fetchFeaturedProjects(signal?: AbortSignal): Promise<Project[]> {
  const response = await fetch(`${API_BASE}/api/projects/featured`, { signal });
  if (!response.ok) throw new Error(`Could not load featured projects (${response.status}).`);
  return response.json() as Promise<Project[]>;
}

export async function fetchProjectBySlug(slug: string, signal?: AbortSignal): Promise<Project> {
  const response = await fetch(`${API_BASE}/api/projects/${encodeURIComponent(slug)}`, { signal });
  if (!response.ok) {
    if (response.status === 404) throw new Error("PROJECT_NOT_FOUND");
    throw new Error(`Could not load project (${response.status}).`);
  }
  return response.json() as Promise<Project>;
}

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  return fetchCollection<Product>("products", signal);
}

export async function fetchTestimonials(signal?: AbortSignal): Promise<Testimonial[]> {
  const response = await fetch(`${API_BASE}/api/testimonials`, { signal });
  if (!response.ok) throw new Error(`Could not load testimonials (${response.status}).`);
  return response.json() as Promise<Testimonial[]>;
}

export async function fetchProjectTestimonials(slug: string, signal?: AbortSignal): Promise<Testimonial[]> {
  const response = await fetch(`${API_BASE}/api/projects/${encodeURIComponent(slug)}/testimonials`, { signal });
  if (!response.ok) throw new Error(`Could not load testimonials (${response.status}).`);
  return response.json() as Promise<Testimonial[]>;
}

async function fetchCollection<T>(collection: "projects" | "products", signal?: AbortSignal): Promise<T[]> {
  const response = await fetch(`${API_BASE}/api/${collection}`, { signal });
  if (!response.ok) throw new Error(`Could not load ${collection} (${response.status}).`);
  return response.json() as Promise<T[]>;
}

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const response = await fetch(`${API_BASE}/api/admin/uploads`, {
    method: "POST",
    credentials: "include",
    headers: {},
    body: form,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail || `Image upload failed (${response.status}).`);
  }
  const result = await response.json() as { url: string };
  return result.url;
}
