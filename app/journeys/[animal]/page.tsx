import { products } from "@/components/ShopProvider";

export const instant = false;

export default async function JourneyDetail({ params }: { params: Promise<{ animal: string }> }) {
  const { animal } = await params;
  const product = products.find((item) => item.animal.toLowerCase() === animal);
  if (!product) return <section className="cart-empty"><h1>Journey not found</h1></section>;
  return (
    <article className="content-page"><section className="content-hero"><div><span className="eyebrow">{product.animal} experience</span><h1>{product.name}</h1><p>{product.description}</p></div><img src={product.image} alt={product.animal} /></section><section className="story-copy"><aside>From ${product.price}<small>per guest</small></aside><div><h2>What to expect</h2><p>A small, guided journey led by our sanctuary team. Routes are chosen around weather and animal wellbeing, keeping the experience calm for everyone.</p></div></section></article>
  );
}
