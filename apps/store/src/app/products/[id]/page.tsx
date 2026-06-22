import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { SEED_PRODUCTS } from '@/lib/seed-products';
import { AddToCartButton } from '@/components/AddToCartButton';

interface Props {
  params: { id: string };
}

export default function ProductPage({ params }: Props) {
  const product = SEED_PRODUCTS.find((p) => p.id === params.id);
  if (!product) notFound();

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden">
            {product.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            )}
          </div>
          <div className="space-y-4">
            <p className="text-sm text-gray-500 uppercase tracking-wide">{product.category}</p>
            <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
            <p className="text-2xl font-semibold text-brand-600">
              ₹{product.price.toLocaleString()}
            </p>
            <p className="text-gray-600">{product.description}</p>
            <AddToCartButton product={product} />
          </div>
        </div>
      </main>
    </div>
  );
}

export function generateStaticParams() {
  return SEED_PRODUCTS.map((p) => ({ id: p.id }));
}
