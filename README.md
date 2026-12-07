# Bundle Builder — Frontend take-home

A React + TypeScript prototype of the "build your security system" flow from the Figma file:
a 4-step accordion builder on the left and a live **"Your security system"** review panel on the right.
Everything renders from one JSON file. A small dependency-free Node API serves that file (the bonus).

| Desktop (1440)               | Tablet (1024)              | Phone (390)               |
| ---------------------------- | -------------------------- | ------------------------- |
| ![Desktop](docs/desktop.png) | ![Tablet](docs/tablet.png) | ![Phone](docs/mobile.png) |

---

## Run it

Requires **Node 18+** (tested on Node 18.16 and 22) and npm.

```bash
npm install
npm run dev          # API on :3001 + Vite on :5173  →  open http://localhost:5173
```

| Script                                                  | What it does                                                                                                            |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                           | Starts the catalog API (`server/index.mjs`, port 3001) and the Vite dev server (port 5173, proxies `/api`).             |
| `npm run dev:web`                                       | Vite only. The app falls back to the bundled JSON when the API isn't reachable, so this works too.                      |
| `npm run build`                                         | Type-checks (`tsc --noEmit`) and builds to `dist/`.                                                                     |
| `npm start`                                             | Serves the production build **and** the API from one Node process on http://localhost:4173 (run `npm run build` first). |
| `npm test`                                              | Runs the unit + integration tests (Vitest + Testing Library, 28 tests).                                                 |
| `npm run lint` / `npm run typecheck` / `npm run format` | ESLint (TypeScript + React hooks rules, zero warnings) / TypeScript check / Prettier.                                   |

---

## What's implemented

- **4-step accordion.** Step 1 is open on load. Clicking a header toggles that step, and only one step is open at a time. Each open step ends with a **Next: …** button that opens the next step and scrolls to it. The last step's button reads "Review your system" and moves focus to the review panel.
- **"N selected"** counts the **distinct products** with quantity > 0 in a step. Variants of the same product count as one product. For the plan step it's 1 when a plan is chosen.
- **Product cards** come from data. Each card shows only what its product has: optional badge, image, title, description, Learn More, optional color chips, stepper, and either a compare-at + active price or a single price. A card with any quantity gets the selected border.
- **Variant selector.** Each variant has **its own count**. The card's stepper is bound to the active color. In the brief's example, after adding 2 White and selecting Black, the stepper reads 0 and White ×2 stays in the review panel. Every variant with a count is its own line in the summary. Products without variants (Doorbell, sensors, microSD) have no selector.
- **Steppers stay in sync.** Card steppers and review-panel steppers dispatch the same action on the same key, so changing either updates the other, the counters, the selected state and the totals. A line set to 0 in the review panel disappears. The required Sense Hub is locked at 1 (both buttons disabled, as in the design).
- **Live review panel.** It groups lines under Cameras / Sensors / Accessories / Plan and also shows shipping, the satisfaction-guarantee badge, the financing line, the total (with the pre-discount total struck through), the savings callout, **Checkout** (a placeholder toast) and **Save my system for later**.
- **Persistence.** "Save my system for later" writes the configuration to `localStorage`: quantities per variant, the active color on every card, the plan and the open step. On the next visit it's restored exactly and a "Welcome back" toast appears. Nothing is saved until the shopper clicks the link.
- **Responsive layouts**, following the three Figma frames:
  - **≥ 1200px**: the two-column desktop frame (builder 770px + review 400px).
  - **768–1199px**: the review panel moves under the builder and splits into two columns, like Figma's "Frame 1736".
  - **< 768px**: edge-to-edge like the iPhone frame. It adds the "Let's get started!" heading, shows "N selected" on collapsed steps, and uses the "Home monitoring plan" label.
  - **≤ 300px card width**: a container query stacks the card image above its content.
- **Accessibility.**
  - Accordion headers are buttons with `aria-expanded` / `aria-controls`.
  - Color chips are native radio inputs (arrow keys work, one tab stop per product).
  - Steppers have labelled buttons ("Increase quantity of Wyze Cam v4, White") and announce their value.
  - The total and the toasts are polite live regions. Struck-through prices carry hidden "Regular price / Sale price" text.
  - Focus rings are visible and `prefers-reduced-motion` is respected.

## How it's put together

```
data/catalog.json         ← the single source of products, steps, categories, plans, pricing config + seed state
server/index.mjs          ← zero-dependency Node server: GET /api/catalog (+ serves dist/ for `npm start`)
src/
  types.ts                ← catalog + state types
  lib/lineKey.ts          ← "productId" or "productId:variantId" — one key per independently-counted line
  lib/pricing.ts          ← pure functions: review groups, totals, savings, financing, "N selected" (all in integer cents)
  state/bundleReducer.ts  ← the only place quantities change
  state/sanitize.ts       ← validates any state (seed or localStorage) against the current catalog
  state/persistence.ts    ← versioned localStorage save/load
  state/BundleProvider.tsx ← provider: reducer + save + toast (hook in state/useBundle.ts)
  hooks/useCatalog.ts     ← fetches /api/catalog, falls back to the bundled JSON
  components/             ← Builder, StepSection, ProductCard, VariantSelector, QuantityStepper, PlanPicker, ReviewPanel, Price, Toast, icons
```

**State is small and normalized:** `{ openStepId, quantities: { [lineKey]: n }, activeVariants: { [productId]: variantId }, planId }`.
Everything else is derived on render: review lines, counts, totals, selected states. Card and review steppers therefore can't drift apart.
Money is computed in integer cents to avoid floating-point drift.

**Adding a product** is a JSON change only: add an entry to `products` with a `stepId` and a `categoryId`, plus optional `variants`, `badge`, `compareAtPrice`, `required`, `min/maxQuantity`.

---

## Decisions & trade-offs

1. **The Figma numbers don't all agree, so I made pricing internally consistent.** On its card, Wyze Cam Pan v3 costs **$34.98** (compare $39.98, "Save 12%"). Its review-panel line, though, shows **2 × = $47.98** (compare $57.98), i.e. $23.99 each. No single unit price satisfies both. I kept the card price, which matches the "Save 12%" badge, and every line is `unit × quantity`. As a result the seeded total is **$209.87** (compare $260.79) instead of the design's $187.89. The savings callout still matches the design exactly (**$50.92**), and every other line matches the design. To reproduce $187.89 instead, set Pan v3 to `23.99 / 28.99` in `catalog.json`.
2. **Total definition.** The total is the product lines plus the plan's first month. Shipping is free and its $5.99 compare-at is shown for information only, which is how the design reaches its $238.81 compare-at total.
3. **Financing ("as low as $X/mo")** uses a standard amortized payment, configurable in `catalog.financing` (12 months @ 36% APR). I couldn't derive the design's $19.19 from its $187.89 total with any clean formula, so I picked a realistic, configurable one.
4. **Font.** The design uses Gilroy, a commercial font. I used **Figtree** (Google Fonts), the closest free geometric sans. Figtree runs slightly wider, so a few font sizes are 1–2px smaller than the Figma values to keep the same line lengths and wrapping.
5. **Imagery.** I didn't have export access to the Figma file, so product photos, chip thumbnails, the guarantee badge and the Wyze shield were cropped from a high-resolution render of the frames (~2× density). The UI icons (step icons, truck, chevrons, steppers) are hand-drawn inline SVGs. Only the white variants have full-size photos in the design, so the card image doesn't change with the color. Review lines for other colors use the color's chip thumbnail.
6. **Steps 2–4 aren't designed in Figma** (they're only shown collapsed). They reuse the same card system:
   - The **plan step** is a single-choice picker. Picking the selected plan again removes it. I added a second plan, "Cam Plus", to make it a real choice.
   - The **sensors** and **extra protection** steps render the pre-populated Motion Sensor, Sense Hub and microSD as cards.
   - The descriptions for those items and the plan copy are mine.
7. **Variant naming in the summary.** The design's lines show only the product name. I add the color under the name only when two colors of the same product are in the system and need to be told apart. Screen readers always hear the color.
8. **Chip highlighting.** The brief said not to focus on it. I still applied the teal border from the design to the active chip. I also added a small count bubble on inactive chips that already have units, so it's visible that Red ×2 is still there while Blue is selected.
9. **Persistence is explicit, not autosave.** That's how the "Save my system for later" link reads. Saved data is versioned and re-validated against the catalog on load: unknown products or colors are dropped, quantities are clamped, and required items are re-added. A stale save from an older catalog can't break the page.
10. **Required hub.** The Sense Hub is locked at quantity 1 to match the design's disabled stepper. A next step would be to tie it to whether any sensor is selected.
11. **Checkout** shows a toast with the total. It's a placeholder by design.

## Not done / next steps

- Visual-regression and end-to-end tests (e.g. Playwright screenshots per breakpoint). The current tests cover the logic and the interactions through the DOM.
- Original image assets from a Figma export instead of crops, plus full-size photos per color variant.
- An expand/collapse animation for the accordion. Panels currently switch instantly, which also keeps focus handling simple.
- A "clear saved system" control, and server-side persistence once there's a real account or cart.
- Currency and locale come from the catalog (`Intl.NumberFormat`), but UI copy isn't externalized for translation.
