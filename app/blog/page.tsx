import type { Metadata } from "next";
import Link from "next/link";
import { getBlogPosts } from "@/lib/wordpress";

export const metadata: Metadata = {
  title: "Blog | Wildfolk Sanctuary",
  description:
    "Stories from the sanctuary — resident diaries, animal care notes and gentle visiting guides from Wildfolk.",
};

function formatDate(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function Blog() {
  const posts = await getBlogPosts();
  const [featured, ...rest] = posts;

  return (
    <article className="content-page blog-page">
      <section className="blog-hero">
        <span className="eyebrow">From the sanctuary</span>
        <h1>
          Stories from <em>the wild side.</em>
        </h1>
        <p>
          Resident diaries, care notes and visiting guides — written between morning feeds and
          evening rounds.
        </p>
      </section>

      {posts.length === 0 ? (
        <section className="blog-empty">
          <h2>No stories yet</h2>
          <p>Our first field notes are on their way. Check back soon.</p>
        </section>
      ) : (
        <>
          {featured && (
            <section className="blog-featured">
              <Link href={`/blog/${featured.slug}`} className="blog-featured-image">
                <img src={featured.featuredImage} alt={featured.title} />
              </Link>
              <div>
                <span className="blog-date">Latest story · {formatDate(featured.date)}</span>
                <h2>
                  <Link href={`/blog/${featured.slug}`}>{featured.title}</Link>
                </h2>
                <p>{featured.excerpt}</p>
                <Link className="text-link" href={`/blog/${featured.slug}`}>
                  Read the story →
                </Link>
              </div>
            </section>
          )}
          <section className="blog-grid">
            {rest.map((post) => (
              <article key={post.id} className="blog-card">
                <Link href={`/blog/${post.slug}`} className="blog-card-image">
                  <img src={post.featuredImage} alt={post.title} />
                </Link>
                <span className="blog-date">{formatDate(post.date)}</span>
                <h2>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p>{post.excerpt}</p>
                <Link className="text-link" href={`/blog/${post.slug}`}>
                  Read more →
                </Link>
              </article>
            ))}
          </section>
        </>
      )}
    </article>
  );
}
