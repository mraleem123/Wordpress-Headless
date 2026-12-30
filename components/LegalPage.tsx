import Link from "next/link";
import { notFound } from "next/navigation";
import { getWordPressPage } from "@/lib/wordpress";

export default async function LegalPage({ slug, eyebrow }: { slug: string; eyebrow: string }) {
  const page = await getWordPressPage(slug);
  if (!page) notFound();

  return (
    <article className="content-page legal-page">
      <section className="legal-hero">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{page.title}</h1>
      </section>
      <section className="legal-content" dangerouslySetInnerHTML={{ __html: page.content }} />
      <section className="legal-footer-note">
        <p>
          Questions about this page?{" "}
          <Link className="text-link" href="/contact-us">
            Contact us →
          </Link>
        </p>
      </section>
    </article>
  );
}
