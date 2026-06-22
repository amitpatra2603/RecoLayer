import { ProductGrid } from '@/components/ProductGrid';
import { Header } from '@/components/Header';
import { SEED_PRODUCTS } from '@/lib/seed-products';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">New Arrivals</h1>
        <p className="text-gray-500 mb-8">Discover our latest collection</p>
        <ProductGrid products={SEED_PRODUCTS} />
      </main>
    </div>
  );
}
