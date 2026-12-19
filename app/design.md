# Pushti — a feast of grain and colour

## Brief and scope

A maximalist redesign inspired by Karnataka and Indian arts for the existing
Mysuru health-mix storefront. Audience: households choosing native-grain blends.
Primary action: choose a blend and prepare an order. Keep the Astro routes,
React order builder, existing product data, original logo and local vector assets.

## Design system

Genre: editorial, with the richly ornamented treatment explicitly requested by
the owner. Theme: custom, Karnataka-inspired. Marketing structure: Catalogue with
a custom illustration centerpiece (H9), centred masthead (N6), story diptych,
four-step process, product collection, order form and statement footer (Ft5).
Privacy: Long Document. Error page: a compact illustrated return-home panel.
All routes share this system. The original minimal accent-percentage constraints
are intentionally superseded by the owner's maximalist brief.

Palette: pomegranate #8B2039, turmeric #EFB94E, deep green #164D43,
rose #EFB9AF, warm paper #FFF4D8, plum ink #3C1722. All interface colours
and font families come from `tokens.css`. Fraunces 600–800 for upright display
type; Sora 400–600 for readable body text; Noto Serif Kannada for Kannada text.
The variable fonts are bundled locally through Fontsource; there are no remote
font requests. Their OFL license notices are included in `public/licenses`.

Signature: a decorative grain still life in an architectural arch, surrounded
by botanical rosettes and stitched geometric borders. Gold outlines refer to
Mysuru painting; coloured bands and repeated geometry refer to textile borders.
These are original digital interpretations, not claims of authentic craft objects.
No religious figures or sacred imagery are used as commercial decoration.

References:

- https://mysore.nic.in/en/mysuru-specialities/ — Mysuru painting and gold detail.
- https://karnatakatourism.org/en/experiences/weaving-traditions-of-karnataka — silk and zari.
- https://cdn.kstdc.co/uploads/2020/04/Karnataka-Travel-Guide.pdf — Kasuti and regional crafts.

## Interaction and accessibility

Four-point spacing tokens; fluid display sizes; 44px minimum control targets.
Native anchors with scroll offsets, keyboard-visible focus, a mobile disclosure
menu, a skip link and semantic headings. Content is visible without JavaScript.
Only colour transitions and small hover lifts; no continuous decorative motion.
Reduced-motion preference disables transitions and smooth scrolling.
Keep ornament SVGs out of the accessibility tree. Give meaningful artwork a title.
Do not place body copy over busy patterns. Contrast is checked in rendered pages.

## Ordering

Keep all four blends and current prices. Product actions select the correct blend
in the React form. Quantity range: 1–20. Order preview and total reflect the same
state. Shipping below the existing ₹499 threshold is not invented. The owner has
deferred setting the real WhatsApp number; show ordering availability honestly.
Do not send messages or deploy as part of this redesign.

## Files and checks

`tokens.css` is imported by `src/styles/redesign.css`, which is loaded after the
original global styles in Base.astro. Existing artwork remains in public/images.
New ornament and hero artwork live in Astro components, with palette tokens.
Validate build, lint, formatting, all three routes, mobile menu, blend handoff,
quantity boundaries, totals, keyboard access and responsive layouts at 320,
375, 414, 768, 1280 and 1440px. Screenshots and test notes belong in artifacts.

## Validation record — 6 October 2026

Production build, ESLint, repository formatting and Astro checks pass; the type
check covers 22 files with zero errors, warnings or hints. All 29 Playwright
checks pass, including six viewport sizes across three routes, automated axe
checks, mobile navigation, keyboard skip link, no-JavaScript content, product
selection, quantity limits, delivery threshold, order preview and local fonts.
Screenshots are in `artifacts/`. The real WhatsApp number remains deferred by
the owner. This work is a local implementation; it has not been deployed.

To run: `npm run dev`. To verify: `npm run check`, `npm run lint`,
`npm run format:check`, `npm run build`, then `npm run test:e2e`.
Windows tests use installed Chrome; on Linux install Playwright Chromium first.

## Exports

### CSS

The complete, authoritative export is [`tokens.css`](./tokens.css). Import it
before any component stylesheet. Font loading is configured in Base.astro.

### Tailwind v4

Optional adapter for a future Tailwind project; not loaded by this Astro site.

```css
@import './tokens.css';
@theme inline {
  --color-background: var(--color-paper);
  --color-foreground: var(--color-ink);
  --color-primary: var(--color-accent);
  --color-primary-foreground: var(--color-accent-ink);
  --color-secondary: var(--color-gold);
  --color-border: var(--color-rule);
  --font-heading: var(--font-display);
  --font-sans: var(--font-body);
  --spacing-md: var(--space-md);
}
```

### DTCG

```json
{
  "color": {
    "paper": { "$type": "color", "$value": "#fff4d8" },
    "ink": { "$type": "color", "$value": "#3c1722" },
    "accent": { "$type": "color", "$value": "#8b2039" },
    "gold": { "$type": "color", "$value": "#efb94e" },
    "green": { "$type": "color", "$value": "#164d43" },
    "pink": { "$type": "color", "$value": "#efb9af" }
  },
  "font": {
    "display": { "$type": "fontFamily", "$value": "Fraunces Variable" },
    "body": { "$type": "fontFamily", "$value": "Sora Variable" },
    "kannada": { "$type": "fontFamily", "$value": "Noto Serif Kannada Variable" }
  }
}
```

### shadcn/ui variables

Optional full-colour adapter for current CSS-variable consumers.

```css
:root {
  --background: var(--color-paper);
  --foreground: var(--color-ink);
  --primary: var(--color-accent);
  --primary-foreground: var(--color-accent-ink);
  --secondary: var(--color-gold);
  --secondary-foreground: var(--color-ink);
  --muted: var(--color-paper-2);
  --muted-foreground: var(--color-ink-2);
  --border: var(--color-rule);
  --input: var(--color-rule);
  --ring: var(--color-focus);
  --radius: var(--radius-input);
}
```
