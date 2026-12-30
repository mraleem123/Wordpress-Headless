export type MenuItem = {
  id: number;
  label: string;
  href: string;
  parent: number;
  order: number;
  children: MenuItem[];
};

export type WordPressPage = {
  id: number;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  featuredImage: string;
  link: string;
  parent: number;
  menuOrder: number;
};

export type ProductCategory = {
  id: number;
  name: string;
  slug: string;
  count: number;
};

const LIVE_WORDPRESS_URL = "https://renowned-springgreen-marten-27.hostingersite.com";

export function getWordPressUrl() {
  return (process.env.WORDPRESS_API_URL ||
    process.env.WP_URL ||
    process.env.NEXT_PUBLIC_WP_URL ||
    LIVE_WORDPRESS_URL
  ).replace(/\/$/, "");
}

export function restRoute(path: string, params: Record<string, string | number> = {}) {
  const baseUrl = getWordPressUrl();
  const query = new URLSearchParams();
  query.set("rest_route", path);
  Object.entries(params).forEach(([key, value]) => query.set(key, String(value)));
  return `${baseUrl}/?${query.toString()}`;
}

async function wpFetch<T>(
  path: string,
  params: Record<string, string | number> = {},
  revalidate = 60,
): Promise<T | null> {
  try {
    const response = await fetch(restRoute(path, params), {
      headers: { Accept: "application/json" },
      next: { revalidate },
    });
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
}

function stripTags(html: string) {
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
}

export function toFrontendPath(href: string) {
  try {
    const url = new URL(href);
    const wordpressHost = new URL(getWordPressUrl()).hostname;
    const internalHosts = new Set([wordpressHost, "backend.local", "localhost"]);
    if (internalHosts.has(url.hostname)) {
      return mapWordPressRoute(url.pathname);
    }
    // External custom menu links stay as they are.
    return href;
  } catch {
    if (href.startsWith("/")) return mapWordPressRoute(href);
  }
  return "/";
}

function mapWordPressRoute(pathname: string) {
  const normalized = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const routes: Record<string, string> = {
    "/": "/",
    "/my-account": "/account",
    "/cart": "/cart",
    "/checkout": "/cart",
    "/plan-a-visit": "/visit",
    "/about-us": "/about",
  };
  return routes[normalized] || normalized || "/";
}

export async function getNavigationMenu(): Promise<MenuItem[]> {
  const fallbackItems: MenuItem[] = [
    { id: 1, label: "Home", href: "/", parent: 0, order: 1, children: [] },
    { id: 2, label: "About Us", href: "/about", parent: 0, order: 2, children: [] },
    { id: 3, label: "My account", href: "/account", parent: 0, order: 3, children: [] },
    { id: 4, label: "Checkout", href: "/cart", parent: 0, order: 4, children: [] },
    { id: 5, label: "Cart", href: "/cart", parent: 0, order: 5, children: [] },
  ];

  type ApiMenuItem = {
    id: number;
    title: string;
    url: string;
    parent: number;
    order: number;
    children?: ApiMenuItem[];
  };
  type ApiMenuResponse = {
    menu: { id: number; name: string; slug: string } | null;
    items: ApiMenuItem[];
  };

  const mapItem = (item: ApiMenuItem): MenuItem => ({
    id: item.id,
    label: stripTags(item.title || ""),
    href: toFrontendPath(item.url || "/"),
    parent: item.parent || 0,
    order: item.order || 0,
    children: (item.children || [])
      .map(mapItem)
      .filter((child) => child.label)
      .sort((a, b) => a.order - b.order),
  });

  try {
    // The classic WordPress menu (Appearance > Menus) is exposed by the
    // Wildfolk Menu API must-use plugin on the backend. Adding, removing,
    // reordering or nesting pages there updates this frontend menu with
    // no code change or redeploy. no-store keeps menu edits immediate.
    const response = await fetch(restRoute("/wildfolk/v1/menu"), {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return fallbackItems;
    const data = await response.json() as ApiMenuResponse;
    const items = (data.items || [])
      .map(mapItem)
      .filter((item) => item.label)
      .sort((a, b) => a.order - b.order);
    return items.length ? items : fallbackItems;
  } catch {
    return fallbackItems;
  }
}

export async function getWordPressPages(): Promise<WordPressPage[]> {
  type ApiPage = {
    id: number;
    slug: string;
    title: { rendered: string };
    content: { rendered: string };
    excerpt: { rendered: string };
    link: string;
    parent: number;
    menu_order: number;
    featured_media: number;
    _embedded?: { "wp:featuredmedia"?: Array<{ source_url?: string }> };
  };
  const pages = await wpFetch<ApiPage[]>("/wp/v2/pages", {
    status: "publish",
    per_page: 100,
    _embed: "wp:featuredmedia",
  });
  return (pages || []).map((page) => ({
    id: page.id,
    slug: page.slug,
    title: stripTags(page.title?.rendered || ""),
    content: page.content?.rendered || "",
    excerpt: stripTags(page.excerpt?.rendered || ""),
    featuredImage: page._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "",
    link: page.link,
    parent: page.parent,
    menuOrder: page.menu_order,
  })).sort((a, b) => a.menuOrder - b.menuOrder);
}

export async function getProductCategories(): Promise<ProductCategory[]> {
  type ApiCategory = { id: number; name: string; slug: string; count: number };
  const categories = await wpFetch<ApiCategory[]>("/wp/v2/product_cat", {
    per_page: 100,
    hide_empty: "false",
  });
  return (categories || []).map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    count: category.count,
  }));
}

export async function getWordPressPage(slug: string): Promise<WordPressPage | null> {
  type ApiPage = {
    id: number;
    slug: string;
    title: { rendered: string };
    content: { rendered: string };
    excerpt: { rendered: string };
    link: string;
    parent: number;
    menu_order: number;
    featured_media: number;
    _embedded?: { "wp:featuredmedia"?: Array<{ source_url?: string }> };
  };
  // WordPress page slugs are the leaf segment only, even for child pages
  // whose frontend URL is /parent/child.
  const leafSlug = slug.split("/").filter(Boolean).pop() || slug;
  const pages = await wpFetch<ApiPage[]>("/wp/v2/pages", {
    slug: leafSlug,
    status: "publish",
    per_page: 1,
    _embed: "wp:featuredmedia",
  });
  const page = pages?.[0];
  if (!page) return null;
  return {
    id: page.id,
    slug: page.slug,
    title: stripTags(page.title?.rendered || ""),
    content: page.content?.rendered || "",
    excerpt: stripTags(page.excerpt?.rendered || ""),
    featuredImage: page._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "",
    link: page.link,
    parent: page.parent,
    menuOrder: page.menu_order,
  };
}

export type BlogPost = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  featuredImage: string;
};

type ApiPost = {
  id: number;
  slug: string;
  date: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  featured_media: number;
  _embedded?: { "wp:featuredmedia"?: Array<{ source_url?: string }> };
};

function fallbackPostImage(slug: string) {
  if (slug.includes("fox")) return "/animals/fox-1.jpg";
  if (slug.includes("koala") || slug.includes("canopy")) return "/animals/koala-2.jpg";
  if (slug.includes("rabbit")) return "/animals/rabbit-2.jpg";
  if (slug.includes("spring")) return "/animals/rabbit-3.jpg";
  if (slug.includes("visit")) return "/animals/fox-3.jpg";
  return "/animals/koala-3.jpg";
}

function mapPost(post: ApiPost): BlogPost {
  return {
    id: post.id,
    slug: post.slug,
    title: stripTags(post.title?.rendered || ""),
    excerpt: stripTags(post.excerpt?.rendered || ""),
    content: post.content?.rendered || "",
    date: post.date,
    featuredImage:
      post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || fallbackPostImage(post.slug),
  };
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const posts = await wpFetch<ApiPost[]>(
    "/wp/v2/posts",
    { status: "publish", per_page: 50, _embed: "wp:featuredmedia" },
    60,
  );
  return (posts || []).map(mapPost).filter((post) => post.title);
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const posts = await wpFetch<ApiPost[]>(
    "/wp/v2/posts",
    { slug, status: "publish", per_page: 1, _embed: "wp:featuredmedia" },
    60,
  );
  const post = posts?.[0];
  return post ? mapPost(post) : null;
}
