import { Link, useParams } from "react-router-dom";
import Meta from "../components/Meta";
import Reveal from "../components/Reveal";
import { assetUrl } from "../api/client";
import { useProducts } from "../hooks/useProducts";
import { whatsappLink } from "../data/site";

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, loading, error } = useProducts();
  const product = products.find((item) => item.slug === slug);

  if (loading) return <main className="shell py-32 text-sm text-walnut" role="status">Loading catalogue item…</main>;
  if (error) return <main className="shell py-32 text-sm text-walnut" role="alert">Catalogue details are temporarily unavailable.</main>;
  if (!product) return <main className="shell py-32"><h1 className="text-4xl">Item not found</h1><Link to="/catalogue" className="btn-outline mt-8">Back to Catalogue</Link></main>;

  return <>
    <Meta title={`${product.name} — Luus Interiors`} description={`${product.description} Enquire about ${product.name} from the Luus Interiors catalogue.`} />
    <section className="pb-20 pt-32 md:pb-28 md:pt-40"><div className="shell">
      <Link to="/catalogue" className="text-xs uppercase tracking-wider2 text-walnut link-underline">← Back to Catalogue</Link>
      <div className="mt-8 grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="grid gap-4 sm:grid-cols-2">{(product.images.length ? product.images : ["/images/hero.webp"]).map((src, i) => <Reveal key={`${src}-${i}`}><div className={`overflow-hidden bg-ivory-deep ${i === 0 ? "aspect-[4/5] sm:col-span-2" : "aspect-square"}`}><img src={assetUrl(src)} alt={`${product.name} — view ${i + 1}`} className="h-full w-full object-cover" loading={i === 0 ? "eager" : "lazy"} /></div></Reveal>)}</div>
        <div className="lg:sticky lg:top-32 lg:self-start"><Reveal><p className="eyebrow">{product.category}</p><h1 className="mt-4 text-4xl tracking-tight md:text-5xl">{product.name}</h1><p className="mt-5 text-lg text-walnut">{product.price_label}</p><p className="mt-8 leading-relaxed text-espresso-light">{product.description}</p><p className="mt-5 text-sm uppercase tracking-wider2">{product.in_stock ? "Available to enquire" : "Currently unavailable"}</p>{product.in_stock && <a href={whatsappLink(`Hello Luus Interiors 👋 I'm interested in ${product.name}. Could you share more details?`)} target="_blank" rel="noopener noreferrer" className="btn-primary mt-8">Enquire on WhatsApp</a>}</Reveal></div>
      </div>
    </div></section>
  </>;
}
