import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getWordPressPage, getWordPressPages } from "@/lib/wordpress";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getWordPressPage(slug.join("/"));
  return page
    ? { title: page.title, description: page.excerpt }
    : { title: "Page not found" };
}

export default async function WordPressPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const page = await getWordPressPage(decodeURIComponent(slug.join("/")));
  if (!page) notFound();
  return (
    <article className="content-page">
      {page.featuredImage && (
        <section className="content-hero">
          <div><span className="eyebrow">From the sanctuary</span><h1>{page.title}</h1></div>
          <img src={page.featuredImage} alt={page.title} />
        </section>
      )}
      <section className="story-copy">
        <aside>Wildfolk<small>Sanctuary</small></aside>
        <div>
          {!page.featuredImage && <h1>{page.title}</h1>}
          <div dangerouslySetInnerHTML={{ __html: page.content }} />
        </div>
      </section>
    </article>
  );
}
