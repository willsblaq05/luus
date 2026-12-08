import { Link } from "react-router-dom";
import { assetUrl } from "../api/client";
import type { Product } from "../types/content";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/catalogue/${product.slug}`} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bronze">
      <div className="aspect-[4/5] overflow-hidden bg-ivory-deep">
        <img
          src={assetUrl(product.images[0] || "/images/hero.webp")}
          alt={product.name}
          className="h-full w-full object-cover img-zoom"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h2 className="text-lg tracking-tight text-espresso transition-colors group-hover:text-bronze-dark md:text-xl">{product.name}</h2>
        <span className="shrink-0 text-[0.65rem] uppercase tracking-wider2 text-walnut">{product.category}</span>
      </div>
      <p className="mt-1 text-xs uppercase tracking-wider2 text-walnut-light">{product.price_label}</p>
    </Link>
  );
}
