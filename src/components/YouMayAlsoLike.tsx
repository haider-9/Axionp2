import { unstable_cache } from 'next/cache';
import ProductCard from '@/components/ProductCard';
import { listCatalogProducts } from '@/features/catalog/server/products';
import type { CatalogProductCard } from '@/features/catalog/contracts';

interface YouMayAlsoLikeProps {
  currentProductId: string;
  categorySlug?: string;
  limit?: number;
}

const getCards = unstable_cache(async (limit: number, category?: string) => {
  const params = new URLSearchParams({ view: 'card', limit: String(limit) });
  if (category) params.set('category', category);
  const { body } = await listCatalogProducts(params);
  if (!body.success) throw new Error(body.error);
  return JSON.parse(JSON.stringify(body.data)) as CatalogProductCard[];
}, ['catalog-recommendation-cards'], { revalidate: 300 });

export default async function YouMayAlsoLike({ currentProductId, categorySlug, limit = 4 }: YouMayAlsoLikeProps) {
  let related: CatalogProductCard[];
  try {
    const cards = await getCards(limit + 1, categorySlug);
    related = cards.filter((product) => product._id !== currentProductId).slice(0, limit);
  } catch (error) {
    console.error('Error loading related products:', error);
    related = [];
  }

  if (categorySlug && related.length < limit) {
    const excluded = new Set([currentProductId, ...related.map((product) => product._id)]);
    try {
      const extra = await getCards(limit + 1);
      related.push(...extra.filter((product) => !excluded.has(product._id)).slice(0, limit - related.length));
    } catch (error) {
      console.error('Error loading fallback products:', error);
    }
  }

  if (!related.length) return null;

  return (
    <section className="mt-12" aria-labelledby="related-products-heading">
      <h2 id="related-products-heading" className="mb-6 text-2xl font-bold">You May Also Like</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((product) => (
          <ProductCard
            key={product._id}
            id={product._id}
            name={product.name}
            price={product.price}
            img={product.images ?? []}
            rating={product.rating}
            numReviews={product.numReviews}
            href={`/product/${product.slug}`}
            priceRange={product.priceRange}
            prefetch={false}
          />
        ))}
      </div>
    </section>
  );
}
