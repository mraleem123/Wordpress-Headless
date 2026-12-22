const posts = [
  { title: "The quiet return of spring", date: "18 Dec 2026", excerpt: "Fresh growth, longer light and the small signs of a sanctuary waking up.", image: "/animals/rabbit-2.jpg" },
  { title: "A canopy guide to koalas", date: "10 Dec 2026", excerpt: "Meet the keepers of the eucalyptus canopy and learn how we protect their quiet.", image: "/animals/koala-2.jpg" },
  { title: "Why foxes choose the evening", date: "02 Dec 2026", excerpt: "A field guide to dusk, scent trails and the patient rhythms of our woodland residents.", image: "/animals/fox-1.jpg" },
];

export default function News() {
  return (
    <article className="inner-page"><div className="page-intro"><span className="eyebrow">Field notes</span><h1>News from the wild.</h1></div><div className="news-grid">{posts.map((post) => <article key={post.title}><img src={post.image} alt="" /><span>{post.date}</span><h2>{post.title}</h2><p>{post.excerpt}</p><b>Read story →</b></article>)}</div></article>
  );
}
