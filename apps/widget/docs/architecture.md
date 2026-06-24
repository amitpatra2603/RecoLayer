# Architecture — Widget

## Build System

Vite is configured in `lib` mode to produce two output formats:

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: 'src/index.ts',
      name: 'RecoLayerWidget',        // window.RecoLayerWidget in UMD
      formats: ['umd', 'es'],
      fileName: (format) => `recolayer-widget.${format === 'es' ? 'mjs' : 'umd.js'}`,
    },
    rollupOptions: {
      external: [],                   // React is bundled in — no peer dep
    },
  },
});
```

React is **bundled inside** the widget output — merchants don't need React on their page. This increases bundle size (~130 KB gzipped) but removes any version conflicts with the host page's dependencies.

## Mount / Unmount API

`src/widget.ts` exposes two functions:

```typescript
mount(selector: string, options: WidgetOptions): void
unmount(selector: string): void
```

Internally, it keeps a `Map<string, Root>` of React roots keyed by selector. This allows multiple independent widget instances on the same page:

```
mount('#reco-top', { productId: 'A', ... })
mount('#reco-bottom', { productId: 'A', strategy: 'similar_users', ... })
```

Calling `unmount('#reco-top')` calls `root.unmount()` and removes the entry from the map, preventing memory leaks.

## Data Flow

```
mount('#reco-widget', { apiKey, productId })
  → createRoot(document.querySelector('#reco-widget'))
  → render(<RecommendationWidget apiKey={apiKey} productId={productId} />)
  → useEffect: fetch /recommendations?productId=...&strategy=...
    headers: { 'x-api-key': apiKey }
  → setState({ products })
  → renders product cards inline
```

No build-time data — everything is fetched at runtime with the merchant's API key.

## Inline Styling

Widgets use inline styles, not CSS classes. This prevents conflicts with the host page's stylesheets:

```tsx
const styles = {
  container: {
    fontFamily: 'system-ui, -apple-system, sans-serif',
    padding: '16px',
    backgroundColor: theme === 'dark' ? '#1a1a1a' : '#ffffff',
    color: theme === 'dark' ? '#ffffff' : '#111111',
    borderRadius: '12px',
  },
  // ...
};

return <div style={styles.container}>...</div>;
```

Never use Tailwind or global CSS in widget code — the host page might not have these loaded.

## Theming

The `theme` option controls light/dark styling. All theme-dependent values are derived at render time from the `theme` prop:

```typescript
const bg = theme === 'dark' ? '#1a1a1a' : '#ffffff';
const text = theme === 'dark' ? '#f5f5f5' : '#111111';
const border = theme === 'dark' ? '#333333' : '#e5e7eb';
```

Custom colors can be added by extending `WidgetOptions` with `primaryColor`, `backgroundColor`, etc.

## Widget Lifecycle in a Merchant's Page

```
1. Merchant adds <div id="reco"> to their page
2. Script tag loads recolayer-widget.umd.js
3. window.RecoLayerWidget is now available
4. Merchant calls RecoLayerWidget.mount('#reco', options)
5. Widget fetches recommendations, renders
6. (optional) Merchant calls RecoLayerWidget.unmount('#reco') on SPA navigation
```
