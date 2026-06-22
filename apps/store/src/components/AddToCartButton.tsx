'use client';

import { useCartStore } from '@/store/cart.store';
import { type Product } from '@/lib/seed-products';
import { ShoppingCart } from 'lucide-react';

interface Props {
  product: Product;
}

export function AddToCartButton({ product }: Props) {
  const addItem = useCartStore((s) => s.addItem);

  return (
    <button
      onClick={() => addItem({ id: product.id, name: product.name, price: product.price, image: product.image })}
      className="flex items-center gap-2 w-full justify-center py-3 bg-brand-600 text-white font-medium rounded-xl hover:bg-brand-700 transition-colors"
    >
      <ShoppingCart className="h-5 w-5" />
      Add to Cart
    </button>
  );
}
