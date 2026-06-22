'use client';

import { Header } from '@/components/Header';
import { useCartStore } from '@/store/cart.store';
import Link from 'next/link';

export default function CartPage() {
  const { items, removeItem, total } = useCartStore();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h1>

        {items.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="mb-4">Your cart is empty</p>
            <Link href="/" className="text-brand-600 hover:underline">
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-200"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.name}</p>
                  <p className="text-sm text-gray-500">
                    ₹{item.price.toLocaleString()} × {item.quantity}
                  </p>
                </div>
                <p className="font-semibold text-gray-900">
                  ₹{(item.price * item.quantity).toLocaleString()}
                </p>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ))}

            <div className="bg-white p-4 rounded-xl border border-gray-200 flex justify-between items-center">
              <span className="font-semibold text-gray-900">Total</span>
              <span className="text-xl font-bold text-gray-900">₹{total().toLocaleString()}</span>
            </div>

            <Link
              href="/checkout"
              className="block w-full text-center py-3 bg-brand-600 text-white font-medium rounded-xl hover:bg-brand-700 transition-colors"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
