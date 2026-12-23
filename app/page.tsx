import HomeHero from "@/components/HomeHero";
import JourneyGrid from "@/components/JourneyGrid";
import LatestStories from "@/components/LatestStories";
import { getProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { products } = await getProducts({ perPage: 6 });
  return (
    <>
      <HomeHero />
      <JourneyGrid products={products} />
      <LatestStories />
    </>
  );
}
