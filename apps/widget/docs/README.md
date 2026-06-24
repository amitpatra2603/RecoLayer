# RecoLayer Widget

A self-contained React component bundled as a UMD/ESM script that merchants embed in any HTML page. No framework dependency from the host page — it mounts into a `<div>` the merchant provides.

## Stack

| Layer | Technology |
|---|---|
| Framework | React 18 (internal only) |
| Language | TypeScript 5 |
| Build | Vite (lib mode — UMD + ESM) |
| Style | Inline CSS (no external stylesheet required) |
| Data | Fetch API (calls RecoLayer recommendations endpoint) |
| Tests | Vitest + @testing-library/react |

## Build Outputs

```
dist/
├── recolayer-widget.umd.js     ← browser global window.RecoLayerWidget
├── recolayer-widget.mjs        ← ES module import
└── recolayer-widget.umd.js.map
```

## Quick Start (for merchants)

```html
<div id="reco-widget"></div>

<script src="https://cdn.recolayer.ai/widget/latest/recolayer-widget.umd.js"></script>
<script>
  RecoLayerWidget.mount('#reco-widget', {
    apiKey: 'rl_live_abc123',
    productId: 'prod_123',
    limit: 5,
    theme: 'light',
  });
</script>
```

## Folder Structure

```
src/
├── widget.ts                  ← mount() / unmount() API
├── components/
│   └── RecommendationWidget.tsx  ← main widget component
├── hooks/
│   └── useWidgetRecommendations.ts
└── index.ts                   ← exports mount, unmount
```

## Docs

| File | What it covers |
|---|---|
| [architecture.md](./architecture.md) | Build system, mount/unmount lifecycle, data flow |
| [developer-guide.md](./developer-guide.md) | Adding features, functional patterns, inline styling |
| [embedding-guide.md](./embedding-guide.md) | How merchants embed the widget in HTML/React/Shopify |
