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
    if (url.hostname !== "backend.local") return url.pathname;
  } catch {
    if (href.startsWith("/")) return href;
  }
  return "/";
}

export async function getNavigationMenu(): Promise<MenuItem[]> {
  type NavigationPost = {
    id: number;
    content?: { rendered?: string };
  };
  const navigations = await wpFetch<NavigationPost[]>("/wp/v2/navigation", { per_page: 100 });
  const navigation = navigations?.[0];
  if (!navigation?.content?.rendered) return [];

  const html = navigation.content.rendered;
  const linkPattern = /<li[^>]*>[\s\S]*?<a[^>]+href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
  const items: MenuItem[] = [];
  let match: RegExpExecArray | null;
  let order = 0;
  while ((match = linkPattern.exec(html))) {
    const href = toFrontendPath(match[1].replace(/&amp;/g, "&"));
    const label = stripTags(match[2].replace(/&amp;/g, "&"));
    if (label) items.push({ id: ++order, label, href, parent: 0, order, children: [] });
  }
  return items;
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
  const pages = await wpFetch<ApiPage[]>("/wp/v2/pages", {
    slug,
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
