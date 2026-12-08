import { useState } from "react";
import Meta from "../components/Meta";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import { useProducts } from "../hooks/useProducts";

export default function Catalogue() {
  const { products, loading, error } = useProducts();
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(products.map((product) => product.category))];
  const visible = category === "All" ? products : products.filter((product) => product.category === category);

  return <>
    <Meta title="Catalogue — Luus Interiors" description="Explore furniture and décor selected by Luus Interiors. Enquire about available pieces in Abuja." />
    <header className="bg-espresso pb-16 pt-36 md:pb-20 md:pt-44">
      <div className="shell"><Reveal><p className="eyebrow text-bronze-light">Furniture & Décor</p><h1 className="mt-5 max-w-3xl text-4xl leading-tight tracking-tight text-ivory md:text-6xl">The Catalogue</h1><p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/70 md:text-lg">Considered pieces selected to bring warmth, function and character to your space.</p></Reveal></div>
    </header>
    <section className="py-14 md:py-20"><div className="shell">
      {!loading && !error && categories.length > 1 && <div className="flex flex-wrap gap-3 border-b border-espresso/10 pb-6" role="group" aria-label="Filter catalogue by category">{categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={`px-5 py-2.5 text-xs font-medium uppercase tracking-wider2 transition-all ${category === item ? "bg-espresso text-ivory" : "border border-espresso/20 text-espresso hover:border-espresso"}`}>{item}</button>)}</div>}
      {loading ? <p className="py-20 text-center text-sm text-walnut" role="status">Loading catalogue…</p> : error ? <p className="py-20 text-center text-sm text-walnut" role="alert">The catalogue is temporarily unavailable. Please try again later.</p> : visible.length ? <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{visible.map((product) => <Reveal key={product.slug}><ProductCard product={product} /></Reveal>)}</div> : <p className="py-20 text-center text-sm uppercase tracking-wider2 text-walnut">New pieces are being curated. Please check back soon.</p>}
    </div></section>
  </>;
}
