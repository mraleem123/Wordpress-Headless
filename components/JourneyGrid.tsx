"use client";

import Link from "next/link";
import type { Product } from "@/lib/products";
import type { ProductCategory } from "@/lib/wordpress";
import { useShop } from "./ShopProvider";

export default function JourneyGrid({
  products,
  categories = [],
  currentCategory,
  page = 1,
  totalPages = 1,
}: {
  products: Product[];
  categories?: ProductCategory[];
  currentCategory?: string;
  page?: number;
  totalPages?: number;
}) {
  const { addToCart } = useShop();
  return (
    <section className="journeys-section">
      <div className="section-heading"><div><span className="eyebrow">Choose your journey</span><h2>Meet the residents</h2></div><Link className="text-link" href="/journeys">View all experiences →</Link></div>
      {categories.length > 0 && (
        <div className="product-filters" aria-label="Product categories">
          <Link className={!currentCategory ? "active" : ""} href="/journeys">All</Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              className={currentCategory === category.slug ? "active" : ""}
              href={`/journeys?category=${encodeURIComponent(category.slug)}`}
            >
              {category.name}
            </Link>
          ))}
        </div>
      )}
      {products.length === 0 && <p className="cart-empty-inline">No products are available right now.</p>}
      <div className="journey-grid">
        {products.map((product, index) => (
          <article className={`journey-card card-${index + 1}`} key={product.id}>
            <Link href={`/journeys/${encodeURIComponent(product.slug)}`} className="card-image"><img src={product.image} alt={product.animal} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/animals/koala-1.jpg"; }} /><span>{index === 0 ? "Gentle · 90 min" : index === 1 ? "Dusk · 75 min" : "Family · 60 min"}</span></Link>
            <div className="card-content"><div><span className="card-animal">{product.animal}</span><h3>{product.name}</h3></div><button onClick={() => addToCart(product)} aria-label={`Add ${product.name} to cart`}><span>{product.onSale ? "Sale" : "From"}</span><strong>{product.onSale ? `$${product.salePrice}` : `$${product.price}`}</strong><b>＋</b></button></div>
          </article>
        ))}
      </div>
      {totalPages > 1 && (
        <nav className="product-pagination" aria-label="Product pagination">
          {page > 1 && (
            <Link href={`/journeys?page=${page - 1}${currentCategory ? `&category=${encodeURIComponent(currentCategory)}` : ""}`}>Previous</Link>
          )}
          <span>Page {page} of {totalPages}</span>
          {page < totalPages && (
            <Link href={`/journeys?page=${page + 1}${currentCategory ? `&category=${encodeURIComponent(currentCategory)}` : ""}`}>Next</Link>
          )}
        </nav>
      )}
    </section>
  );
}
