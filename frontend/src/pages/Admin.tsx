import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { API_BASE, assetUrl, uploadImage } from "../api/client";

type Kind = "projects" | "products" | "testimonials";

type RecordItem = {
  id: number | string;
  slug?: string;
  title?: string;
  name?: string;
  category: string;
  location?: string;
  overview?: string;
  description?: string;
  details?: string[];
  images: string[];
  featured: boolean;
  published?: boolean;
  sort_order: number;
  display_order?: number;
  price_label?: string;
  in_stock?: boolean;
  quote?: string;
  client_name?: string;
  project_name?: string;
  project_id?: number | null;
  rating?: number;
  photo_url?: string;
};

type FormData = Partial<Omit<RecordItem, "images" | "details">> & {
  images?: string[] | string;
  details?: string[] | string;
};

const blank = (kind: Kind): FormData => kind === "projects"
  ? {
      slug: "",
      title: "",
      category: "Residential",
      location: "Abuja",
      overview: "",
      description: "",
      details: [],
      images: [],
      featured: false,
      published: true,
      sort_order: 0,
      display_order: 0,
    }
  : kind === "testimonials"
  ? {
      quote: "",
      client_name: "",
      project_name: "",
      project_id: null,
      rating: 5,
      photo_url: "",
      published: true,
      display_order: 0,
    }
  : {
      slug: "",
      name: "",
      category: "Furniture",
      description: "",
      price_label: "Price on request",
      images: [],
      in_stock: true,
      featured: false,
      sort_order: 0,
    };

function toLines(value?: string[] | string): string[] {
  return typeof value === "string"
    ? value.split("\n").map((line) => line.trim()).filter(Boolean)
    : value ?? [];
}

export default function Admin() {
  const [authenticated, setAuthenticated] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [kind, setKind] = useState<Kind>("projects");
  const [items, setItems] = useState<RecordItem[]>([]);
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const [form, setForm] = useState<FormData>(blank("projects"));
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");

  function getCsrfToken(): string {
    const match = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith("luus_admin_csrf="));
    return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : "";
  }

  const request = useCallback(async (path: string, init: RequestInit = {}) => {
    const method = (init.method || "GET").toUpperCase();
    const csrfToken = getCsrfToken();
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(!["GET", "HEAD", "OPTIONS"].includes(method) && csrfToken
          ? { "X-CSRF-Token": csrfToken }
          : {}),
        ...init.headers,
      },
    });
    if (response.status === 401) {
      setAuthenticated(false);
      throw new Error("Session expired. Sign in again.");
    }
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(body?.detail || `Request failed (${response.status})`);
    }
    return response.status === 204 ? null : response.json();
  }, []);

  const load = useCallback(async () => {
    if (!authenticated) return;
    try {
      setItems(await request(kind === "projects"
        ? "/api/admin/projects"
        : kind === "products"
          ? "/api/admin/products"
          : "/api/admin/testimonials"));
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load entries.");
    }
  }, [authenticated, kind, request]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/auth/session`, { credentials: "include" })
      .then((response) => {
        if (!active) return;
        setAuthenticated(response.ok);
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      })
      .finally(() => {
        if (active) setSessionChecked(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    setEditing(null);
    setForm(blank(kind));
  }, [kind]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`${API_BASE}/api/auth/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });
      if (!response.ok) throw new Error("Incorrect password");
      setAuthenticated(true);
      setPassword("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  function edit(item: RecordItem) {
    setEditing(item);
    setForm({ ...item });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setField(field: keyof RecordItem, value: unknown) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const payload = {
      ...form,
      images: toLines(form.images),
      details: toLines(form.details),
    };
    try {
      await request(
        editing ? `/api/admin/${kind}/${editing.id}` : `/api/admin/${kind}`,
        { method: editing ? "PUT" : "POST", body: JSON.stringify(payload) },
      );
      setMessage(editing ? "Changes saved." : "Entry added.");
      setEditing(null);
      setForm(blank(kind));
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save entry.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      const url = await uploadImage(file);
      setForm((current) => ({
        ...current,
        images: [...toLines(current.images), url],
      }));
      setMessage("Image uploaded. Save the entry to attach it.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: RecordItem) {
    if (!window.confirm(`Delete "${item.title || item.name || item.client_name || "entry"}"? This cannot be undone.`)) return;
    try {
      await request(`/api/admin/${kind}/${item.id}`, { method: "DELETE" });
      setMessage("Entry deleted.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete entry.");
    }
  }

  async function signOut() {
    try {
      await request("/api/auth/logout", { method: "POST" });
    } finally {
      setAuthenticated(false);
      setItems([]);
    }
  }

  async function toggleProject(item: RecordItem, field: "published" | "featured") {
    if (kind !== "projects") return;
    const current = field === "published"
      ? item.published !== false
      : item.featured;
    try {
      await request(`/api/admin/projects/${item.id}/${field}`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: !current }),
      });
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update entry.");
    }
  }

  if (!sessionChecked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-espresso">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-bronze border-t-transparent" />
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-espresso px-5">
        <form onSubmit={signIn} className="w-full max-w-md bg-ivory p-8 shadow-2xl md:p-12">
          <img
            src="/images/logo-dark.png"
            alt="Luus Interiors"
            width={83}
            height={38}
            className="h-9 w-auto"
          />
          <h1 className="mt-3 font-display text-4xl text-espresso">Admin sign in</h1>
          <label className="mt-8 block text-xs font-medium uppercase tracking-wider2 text-espresso">
            Password
            <input
              autoComplete="current-password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full border border-espresso/20 bg-white px-4 py-3 text-base text-espresso normal-case"
            />
          </label>
          {message && <p role="alert" className="mt-4 text-sm text-red-700">{message}</p>}
          <button className="btn-primary mt-6 w-full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </main>
    );
  }

  const visibleItems = items.filter((item) => {
    const label = `${item.title || item.name || item.client_name || ""} ${item.category || ""} ${item.slug || ""} ${item.quote || ""}`;
    return label.toLowerCase().includes(search.toLowerCase());
  });
  const publishedCount = kind === "projects"
    ? items.filter((item) => item.published !== false).length
    : items.length;
  const draftCount = kind === "projects"
    ? items.filter((item) => item.published === false).length
    : 0;
  const featuredCount = items.filter((item) => item.featured).length;

  const inputClass = "mt-2 w-full border border-espresso/20 bg-white px-3 py-2.5 text-sm";
  const textField = (label: string, field: keyof RecordItem, multiline = false) => (
    <label key={field} className="block text-xs font-medium uppercase tracking-wider2 text-espresso">
      {label}
      {multiline ? (
        <textarea
          rows={field === "overview" || field === "description" ? 4 : 3}
          value={Array.isArray(form[field]) ? (form[field] as string[]).join("\n") : String(form[field] ?? "")}
          onChange={(event) => setField(field, event.target.value)}
          className={`${inputClass} normal-case`}
        />
      ) : (
        <input
          required={field === "slug" || field === "title" || field === "name"}
          value={String(form[field] ?? "")}
          onChange={(event) => setField(
            field,
            field === "sort_order" || field === "display_order" || field === "rating"
              ? Number(event.target.value)
              : event.target.value,
          )}
          className={`${inputClass} normal-case`}
        />
      )}
    </label>
  );

  return (
    <main className="min-h-screen bg-[#f6f3ed] text-espresso">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-espresso px-5 py-7 text-ivory md:flex">
        <div>
          <img
            src="/images/logo-light.png"
            alt="Luus Interiors"
            width={83}
            height={38}
            className="h-9 w-auto"
          />
          <p className="mt-1 text-[0.65rem] uppercase tracking-wider2 text-ivory/50">Admin dashboard</p>
        </div>
        <nav className="mt-10 space-y-2" aria-label="Admin navigation">
          {(["projects", "products", "testimonials"] as Kind[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setKind(tab)}
              className={`w-full rounded px-4 py-3 text-left text-sm ${
                kind === tab ? "bg-ivory text-espresso" : "text-ivory/70 hover:bg-ivory/10"
              }`}
            >
              {tab === "products" ? "Catalogue" : tab === "testimonials" ? "Testimonials" : "Projects"}
            </button>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => void signOut()}
          className="mt-auto border-t border-ivory/10 pt-5 text-left text-sm text-ivory/70"
        >
          Sign out
        </button>
      </aside>

      <div className="md:ml-64">
        <header className="border-b border-espresso/10 bg-ivory px-5 py-5 md:px-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider2 text-walnut">Content management</p>
              <h1 className="mt-1 text-3xl font-display">
                {kind === "products" ? "Catalogue" : kind === "testimonials" ? "Testimonials" : "Projects"}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className="text-sm underline md:hidden"
            >
              Sign out
            </button>
          </div>
        </header>

        <div className="p-5 md:p-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Total", items.length],
              ["Published", publishedCount],
              ["Draft", draftCount],
              ["Featured", featuredCount],
            ].map(([label, count]) => (
              <div key={String(label)} className="rounded border border-espresso/10 bg-ivory p-5">
                <p className="text-xs uppercase tracking-wider2 text-walnut">{label}</p>
                <p className="mt-2 text-3xl font-display">{count}</p>
              </div>
            ))}
          </div>

          {message && (
            <p role="status" className="mt-5 rounded border border-bronze/30 bg-ivory px-4 py-3 text-sm text-bronze-dark">
              {message}
            </p>
          )}

          <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_390px]">
            <section>
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-xl">Entries</h2>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search..."
                  className="w-full max-w-64 border border-espresso/15 bg-ivory px-3 py-2 text-sm"
                />
              </div>

              <div className="overflow-hidden rounded border border-espresso/10 bg-ivory">
                {visibleItems.length ? visibleItems.map((item) => (
                  <article key={item.id} className="flex items-center justify-between gap-4 border-b border-espresso/10 p-4 last:border-0">
                    <div className="flex min-w-0 items-center gap-3">
                      {item.images?.[0] && (
                        <img src={assetUrl(item.images[0])} alt="" className="h-14 w-14 rounded object-cover" />
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate font-medium">
                          {item.title || item.name || item.client_name || "Client testimonial"}
                        </h3>
                        <p className="mt-1 text-xs text-walnut">
                          {kind === "testimonials"
                            ? item.project_name || "General testimonial"
                            : `${item.category} · /${item.slug}`}
                        </p>
                        {kind === "projects" && (
                          <p className="mt-1 text-xs text-walnut">
                            {item.published === false ? "Draft" : "Published"} · {item.featured ? "Featured" : "Standard"}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-3">
                      {kind === "projects" && (
                        <>
                          <button
                            type="button"
                            onClick={() => void toggleProject(item, "published")}
                            className="text-sm underline"
                          >
                            {item.published === false ? "Publish" : "Unpublish"}
                          </button>
                          <button
                            type="button"
                            onClick={() => void toggleProject(item, "featured")}
                            className="text-sm underline"
                          >
                            {item.featured ? "Unfeature" : "Feature"}
                          </button>
                        </>
                      )}
                      <button type="button" onClick={() => edit(item)} className="text-sm underline">Edit</button>
                      <button type="button" onClick={() => void remove(item)} className="text-sm text-red-700 underline">Delete</button>
                    </div>
                  </article>
                )) : (
                  <p className="p-10 text-center text-sm text-walnut">
                    No entries found.
                  </p>
                )}
              </div>
            </section>

            <form onSubmit={save} className="h-fit rounded border border-espresso/10 bg-ivory p-5 md:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl">{editing ? "Edit entry" : "Add entry"}</h2>
                {editing && (
                  <button type="button" onClick={() => { setEditing(null); setForm(blank(kind)); }} className="text-sm underline">
                    Cancel
                  </button>
                )}
              </div>

              <div className="mt-5 space-y-4">
                {kind === "testimonials" ? (
                  <>
                    {textField("Quote", "quote", true)}
                    {textField("Client name", "client_name")}
                    {textField("Project name", "project_name")}
                    {textField("Photo URL", "photo_url")}
                    {textField("Rating (1–5)", "rating")}
                  </>
                ) : (
                  <>
                    {textField("URL slug", "slug")}
                    {textField(kind === "projects" ? "Project title" : "Product name", kind === "projects" ? "title" : "name")}
                    {textField("Category", "category")}
                  </>
                )}
                {kind === "projects" ? (
                  <>
                    {textField("Location", "location")}
                    {textField("Overview", "overview", true)}
                    {textField("Design details (one per line)", "details", true)}
                  </>
                ) : kind === "products" ? (
                  <>
                    {textField("Description", "description", true)}
                    {textField("Price label", "price_label")}
                    <label className="flex items-center gap-2 text-sm normal-case">
                      <input type="checkbox" checked={Boolean(form.in_stock)} onChange={(event) => setField("in_stock", event.target.checked)} />
                      In stock
                    </label>
                  </>
                ) : null}
                {kind !== "testimonials" && textField("Image URLs (one per line)", "images", true)}
                {kind !== "testimonials" && (
                <label className="block text-xs font-medium uppercase tracking-wider2 text-espresso">
                  Upload an image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    onChange={uploadFile}
                    disabled={busy}
                    className="mt-2 block w-full text-sm normal-case file:mr-4 file:border-0 file:bg-espresso file:px-4 file:py-2 file:text-ivory"
                  />
                </label>
                )}
                {textField("Display order", "display_order")}
                {kind !== "testimonials" && (
                <label className="flex items-center gap-2 text-sm normal-case">
                  <input type="checkbox" checked={Boolean(form.featured)} onChange={(event) => setField("featured", event.target.checked)} />
                  Featured
                </label>
                )}
                {(kind === "projects" || kind === "testimonials") && (
                  <label className="flex items-center gap-2 text-sm normal-case">
                    <input type="checkbox" checked={form.published !== false} onChange={(event) => setField("published", event.target.checked)} />
                    Published
                  </label>
                )}
                <button disabled={busy} className="btn-primary w-full">
                  {busy ? "Saving…" : editing ? "Save changes" : "Add entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
