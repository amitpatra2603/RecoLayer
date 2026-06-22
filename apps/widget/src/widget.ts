import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { RecommendationWidget } from './components/RecommendationWidget';

const roots = new Map<Element, Root>();

interface MountOptions {
  apiKey: string;
  apiUrl?: string;
  userId: string;
  productId?: string;
  limit?: number;
  theme?: 'light' | 'dark';
}

export function mount(container: Element | string, options: MountOptions): void {
  const el = typeof container === 'string' ? document.querySelector(container) : container;
  if (!el) return;

  const root = createRoot(el);
  roots.set(el, root);
  root.render(React.createElement(RecommendationWidget, options));
}

export function unmount(container: Element | string): void {
  const el = typeof container === 'string' ? document.querySelector(container) : container;
  if (!el) return;

  const root = roots.get(el);
  root?.unmount();
  roots.delete(el);
}
