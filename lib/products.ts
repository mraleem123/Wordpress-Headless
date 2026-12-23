export type Product = {
  id: number;
  name: string;
  price: number;
  regularPrice: number;
  salePrice: number;
  onSale: boolean;
  image: string;
  animal: string;
  description: string;
  slug: string;
  categories: Array<{ id: number; name: string; slug: string }>;
  inStock: boolean;
  stockStatus: string;
};

export const fallbackProducts: Product[] = [
  {
    id: 101,
    name: "Koala Experience",
    animal: "Koala",
    price: 48,
    image: "/animals/koala-1.jpg",
    description: "A quiet canopy walk with a wildlife guide and a protected koala lookout.",
    slug: "koala-experience",
    regularPrice: 48,
    salePrice: 48,
    onSale: false,
    categories: [],
    inStock: true,
    stockStatus: "instock",
  },
  {
    id: 102,
    name: "Red Fox Journey",
    animal: "Fox",
    price: 42,
    image: "/animals/fox-1.jpg",
    description: "An intimate dusk trail through restored woodland and grassland habitat.",
    slug: "fox-experience",
    regularPrice: 42,
    salePrice: 42,
    onSale: false,
    categories: [],
    inStock: true,
    stockStatus: "instock",
  },
  {
    id: 103,
    name: "Sanctuary Rabbit Walk",
    animal: "Rabbit",
    price: 36,
    image: "/animals/rabbit-1.jpg",
    description: "A gentle field journey to meet our free-roaming rabbit residents.",
    slug: "rabbit-experience",
    regularPrice: 36,
    salePrice: 36,
    onSale: false,
    categories: [],
    inStock: true,
    stockStatus: "instock",
  },
];

type WooProduct = {
  id: number;
  name: string;
  slug: string;
  description?: string;
  short_description?: string;
  prices?: {
    price?: string;
    regular_price?: string;
    sale_price?: string;
  };
  images?: Array<{ src?: string }>;
  on_sale?: boolean;
  regular_price?: string;
  sale_price?: string;
  stock_status?: string;
  categories?: Array<{ id: number; name: string; slug: string }>;
  is_in_stock?: boolean;
  stock_availability?: { text?: string; class?: string };
};

export type ProductResult = {
  products: Product[];
  total: number;
  totalPages: number;
};

import { getWordPressUrl } from "./wordpress";

export async function getProducts(options: {
  page?: number;
  perPage?: number;
  category?: string;
} = {}): Promise<ProductResult> {
  const baseUrl = getWordPressUrl();
  const page = options.page || 1;
  const perPage = Math.min(options.perPage || 12, 100);

  try {
    const params = new URLSearchParams({
      rest_route: "/wc/store/v1/products",
      page: String(page),
      per_page: String(perPage),
    });
    if (options.category) params.set("category", options.category);
    let response = await fetch(`${baseUrl}/?${params.toString()}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    let items = response.ok ? await response.json() as WooProduct[] : [];
    if (items.length === 0) {
      const consumerKey = process.env.WOOCOMMERCE_CONSUMER_KEY;
      const consumerSecret = process.env.WOOCOMMERCE_CONSUMER_SECRET;
      if (consumerKey && consumerSecret) {
        const wcParams = new URLSearchParams({
          rest_route: "/wc/v3/products",
          page: String(page),
          per_page: String(perPage),
          consumer_key: consumerKey,
          consumer_secret: consumerSecret,
        });
        if (options.category) wcParams.set("category", options.category);
        response = await fetch(`${baseUrl}/?${wcParams.toString()}`, {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (response.ok) items = await response.json() as WooProduct[];
      }
    }
    if (!response.ok && items.length === 0) return { products: [], total: 0, totalPages: 0 };
    if (!Array.isArray(items)) return { products: [], total: 0, totalPages: 0 };
    const total = Number(response.headers.get("x-wp-total") || items.length);
    const totalPages = Number(response.headers.get("x-wp-totalpages") || 1);

    const products = items.map((item) => {
      const name = item.name || item.slug;
      const animal = name.replace(/\s+(Experience|Journey|Walk)$/i, "");
      const localImage = fallbackProducts.find((product) => product.animal.toLowerCase() === animal.toLowerCase())?.image;
      const imageUrl = item.images?.[0]?.src;
      const publicImageUrl = (imageUrl
        ? `/api/image?url=${encodeURIComponent(imageUrl.replace(/^https?:\/\/backend\.local/, baseUrl))}`
        : localImage || "/animals/koala-1.jpg");
      const storePrice = item.prices?.regular_price || item.prices?.price || item.regular_price || "0";
      const storeSalePrice = item.prices?.sale_price || item.prices?.price || item.sale_price || storePrice;
      const regularPrice = item.prices
        ? Number(storePrice) / 100
        : Number(storePrice);
      const salePrice = item.prices
        ? Number(storeSalePrice) / 100
        : Number(storeSalePrice);
      const price = regularPrice === 0 ? 0 : (item.on_sale && salePrice > 0 ? salePrice : regularPrice);
      return {
        id: item.id,
        name,
        animal,
        price,
        regularPrice,
        salePrice,
        onSale: Boolean(item.on_sale),
        image: publicImageUrl,
        description: (item.short_description || item.description || "").replace(/<[^>]*>/g, "").trim(),
        slug: item.slug,
        categories: item.categories || [],
        inStock: item.is_in_stock !== false,
        stockStatus: item.stock_status || item.stock_availability?.class || (item.is_in_stock === false ? "outofstock" : "instock"),
      };
    });
    return { products, total, totalPages };
  } catch {
    return { products: [], total: 0, totalPages: 0 };
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const result = await getProducts({ perPage: 100 });
  return result.products.find((product) => product.slug === slug) || null;
}
