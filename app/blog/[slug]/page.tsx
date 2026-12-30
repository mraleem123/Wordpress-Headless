import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPost, getBlogPosts } from "@/lib/wordpress";

type Props = { params: Promise<{ slug: string }> };

function formatDate(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return { title: "Blog | Wildfolk Sanctuary" };
  return {
    title: `${post.title} | Wildfolk Sanctuary`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  const more = (await getBlogPosts()).filter((item) => item.slug !== slug).slice(0, 3);

  return (
    <article className="content-page blog-post-page">
      <section className="blog-post-hero">
        <Link className="text-link" href="/blog">
          ← All stories
        </Link>
        <span className="blog-date">{formatDate(post.date)}</span>
        <h1>{post.title}</h1>
        {post.excerpt && <p className="blog-post-lede">{post.excerpt}</p>}
      </section>
      <img className="blog-post-image" src={post.featuredImage} alt={post.title} />
      <section
        className="blog-post-content"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
      {more.length > 0 && (
        <section className="blog-more">
          <span className="eyebrow">Keep reading</span>
          <div className="blog-grid">
            {more.map((item) => (
              <article key={item.id} className="blog-card">
                <Link href={`/blog/${item.slug}`} className="blog-card-image">
                  <img src={item.featuredImage} alt={item.title} />
                </Link>
                <span className="blog-date">{formatDate(item.date)}</span>
                <h2>
                  <Link href={`/blog/${item.slug}`}>{item.title}</Link>
                </h2>
                <p>{item.excerpt}</p>
                <Link className="text-link" href={`/blog/${item.slug}`}>
                  Read more →
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
