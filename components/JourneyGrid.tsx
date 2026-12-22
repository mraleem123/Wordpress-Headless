"use client";

import Link from "next/link";
import { useShop, products } from "./ShopProvider";

export default function JourneyGrid() {
  const { addToCart } = useShop();
  return (
    <section className="journeys-section">
      <div className="section-heading"><div><span className="eyebrow">Choose your journey</span><h2>Meet the residents</h2></div><Link className="text-link" href="/journeys">View all experiences →</Link></div>
      <div className="journey-grid">
        {products.map((product, index) => (
          <article className={`journey-card card-${index + 1}`} key={product.id}>
            <Link href={`/journeys/${product.animal.toLowerCase()}`} className="card-image"><img src={product.image} alt={product.animal} /><span>{index === 0 ? "Gentle · 90 min" : index === 1 ? "Dusk · 75 min" : "Family · 60 min"}</span></Link>
            <div className="card-content"><div><span className="card-animal">{product.animal}</span><h3>{product.name}</h3></div><button onClick={() => addToCart(product)} aria-label={`Add ${product.name} to cart`}><span>From</span><strong>${product.price}</strong><b>＋</b></button></div>
          </article>
        ))}
      </div>
    </section>
  );
}
