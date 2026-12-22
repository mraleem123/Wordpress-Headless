import Link from "next/link";

export default function HomeHero() {
  return (
    <section className="hero">
      <div className="hero-art" role="img" aria-label="Fox moving through sanctuary grassland">
        <img src="/animals/fox-2.jpg" alt="" />
        <div className="hero-badge"><span>400</span><small>acres to roam</small></div>
      </div>
      <div className="hero-copy">
        <span className="eyebrow">Wild encounters, thoughtfully made</span>
        <h1>Walk into their <em>world.</em></h1>
        <p>Meet extraordinary animals in 400 acres of protected sanctuary—at their pace, from a respectful distance.</p>
        <div className="hero-actions"><Link className="button primary" href="/journeys">Explore journeys</Link><Link className="text-link" href="/about">Discover our story →</Link></div>
      </div>
    </section>
  );
}
