import { getProductBySlug, getProducts } from "@/lib/products";
import AddToCartButton from "@/components/AddToCartButton";

export default async function JourneyDetail({ params }: { params: Promise<{ animal: string }> }) {
  const { animal } = await params;
  const slug = decodeURIComponent(animal).toLowerCase();
  const product = await getProductBySlug(slug);
  if (!product) return <section className="cart-empty"><h1>Journey not found</h1></section>;
  return (
    <article className="content-page">
      <section className="content-hero">
        <div>
          <span className="eyebrow">{product.categories.map((category) => category.name).join(" · ") || "Wildlife journey"}</span>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
        </div>
        <img src={product.image} alt={product.name} />
      </section>
      <section className="story-copy">
        <aside>
          {product.onSale ? (
            <><s>${product.regularPrice}</s><br />${product.salePrice}</>
          ) : <>${product.price}</>}
          <small>{product.inStock ? "In stock" : "Out of stock"} · per guest</small>
        </aside>
        <div>
          <h2>What to expect</h2>
          <p>A small, guided journey led by our sanctuary team. Routes are chosen around weather and animal wellbeing, keeping the experience calm for everyone.</p>
          {product.categories.length > 0 && <p><b>Categories:</b> {product.categories.map((category) => category.name).join(", ")}</p>}
          <AddToCartButton product={product} />
        </div>
      </section>
    </article>
  );
}
