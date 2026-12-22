import Link from "next/link";

export default function LatestStories() {
  const stories = [
    { title: "The quiet return of spring", date: "Dec 18", image: "/animals/rabbit-2.jpg", tag: "Field note" },
    { title: "A canopy guide to koalas", date: "Dec 10", image: "/animals/koala-3.jpg", tag: "Wildlife" },
  ];
  return (
    <section className="stories-section">
      <div className="upcoming"><span className="eyebrow">Coming soon</span><p className="event-date"><b>07</b><span>Jan<br/>2027</span></p><h2>Twilight at the sanctuary</h2><p>Walk the golden hour trail and watch the grasslands come alive.</p><Link className="text-link" href="/news">See upcoming events →</Link></div>
      <div className="latest"><div className="section-heading"><div><span className="eyebrow">Latest from the field</span><h2>Stories & news</h2></div></div><div className="story-list">{stories.map((story) => <Link href="/news" className="story-row" key={story.title}><img src={story.image} alt="" /><div><span>{story.tag} · {story.date}</span><h3>{story.title}</h3></div><b>→</b></Link>)}</div></div>
    </section>
  );
}
