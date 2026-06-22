---
name: Kinetic Intelligence
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#464555'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#41485e'
  on-tertiary: '#ffffff'
  tertiary-container: '#586076'
  on-tertiary-container: '#d4dbf5'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#dae2fd'
  tertiary-fixed-dim: '#bec6e0'
  on-tertiary-fixed: '#131b2e'
  on-tertiary-fixed-variant: '#3f465c'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  code-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter-desktop: 24px
  margin-desktop: 40px
  gutter-mobile: 16px
  margin-mobile: 20px
  container-max: 1440px
---

## Brand & Style
The design system is engineered for a high-performance RaaS (Recommendation as a Service) platform. The brand personality is **authoritative, analytical, and seamless**. It balances the technical rigor of a developer tool with the high-conversion requirements of modern e-commerce.

The design style is **Corporate Modern with a "Data-First" focus**. It prioritizes extreme clarity and information density without sacrificing aesthetic sophistication. By utilizing a refined grid, systematic spacing, and a restricted color palette, the UI disappears to let the performance metrics and product recommendations take center stage. The emotional response should be one of total confidence in the underlying algorithm's precision.

## Colors
The palette is centered around **Indigo-600 (#4F46E5)** as the primary action color, signaling intelligence and technological depth. **Emerald-500 (#10B981)** is reserved strictly for success states, growth trends, and conversion metrics, creating a psychological link between the engine's performance and merchant profit.

**Slate-900 (#0F172A)** provides the grounding neutral for high-contrast typography and deep navigation sidebars in the merchant dashboard. The background utilizes a very subtle cool-gray scale to differentiate between surface layers without relying on heavy borders.

## Typography
This design system employs a dual-sans strategy. **Geist** is used for headlines, labels, and data points to provide a technical, monolinear precision that feels "engineered." **Inter** is utilized for all body copy and descriptions to ensure maximum readability in dense documentation and merchant settings.

For the Merchant Dashboard, use `label-md` for table headers and `code-sm` for API keys or JSON payload previews. In the Demo Store environment, prioritize `display-lg` for hero recommendations to create a high-end retail feel.

## Layout & Spacing
The system uses a **12-column fluid grid** for the Merchant Dashboard and Demo Store, while Widgets utilize a **fixed-width container model**. 

A strict 4px baseline grid ensures vertical rhythm. Dashboards should utilize "Generous Whitespace" (padding of 32px+) between major data modules to prevent cognitive overload. For Embeddable Widgets, spacing is tightened to an 8px/16px scale to ensure they remain unobtrusive within third-party e-commerce sites.

## Elevation & Depth
Hierarchy is established through **Tonal Layering** and **Subtle Ambient Shadows**. 

1. **Level 0 (Base):** #F8FAFC (Neutral Background).
2. **Level 1 (Cards/Modules):** Pure white surface with a 1px border (#E2E8F0) and a very soft 4px blur shadow at 2% opacity.
3. **Level 2 (Overlays/Dropdowns):** Pure white surface with a 12px blur shadow at 8% opacity.

Avoid heavy dark shadows. The goal is to make elements appear "seated" on the page rather than floating far above it.

## Shapes
The shape language is **Professional and Controlled**. A `roundedness` level of `1` (Soft) is applied across all primary components. This choice provides just enough softness to feel modern and accessible while maintaining the sharp, architectural lines expected of a high-performance B2B tool. Small components like tags and badges may use a slightly higher radius (4px) to distinguish them from structural layout blocks.

## Components
- **Buttons:** Primary buttons use a solid Indigo fill with white text. Secondary buttons use a 1px Slate-200 border with a subtle hover state (background: #F1F5F9).
- **Cards:** Dashboard cards must feature a "Header-Body-Footer" structure. The header often contains a Geist-weight label and a Secondary-color metric trend (e.g., +12%).
- **Inputs:** Use 1px borders (#CBD5E1). On focus, the border transitions to Indigo-500 with a 2px soft outer glow.
- **Widgets:** Product recommendation blocks for the Demo Store should have a "ghost" border that only appears on hover to maintain a clean aesthetic within the merchant's site.
- **Data Visualization:** Use a primary Indigo stroke for main data lines and a Secondary Teal for "Target" or "Previous Period" comparisons.
- **Chips/Status:** Use a "Soft Tint" style—e.g., a "Live" status has a light green background at 10% opacity with 100% opacity green text.