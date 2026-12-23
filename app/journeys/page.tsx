import JourneyGrid from "@/components/JourneyGrid";
import { getProducts } from "@/lib/products";
import { getProductCategories } from "@/lib/wordpress";

export const dynamic = "force-dynamic";

export default async function Journeys({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(Number(params.page || 1), 1);
  const { products, totalPages } = await getProducts({
    page,
    perPage: 12,
    category: params.category,
  });
  const categories = await getProductCategories();
  return (
    <div className="inner-page">
      <div className="page-intro">
        <span className="eyebrow">Sanctuary journeys</span>
        <h1>Choose a little wonder.</h1>
        <p>Every ticket supports habitat care, enrichment and veterinary services across our 400-acre sanctuary.</p>
      </div>
      <JourneyGrid
        products={products}
        categories={categories}
        currentCategory={params.category}
        page={page}
        totalPages={totalPages}
      />
    </div>
  );
}
